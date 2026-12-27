#!/usr/bin/env python3
"""Run the 32 real FoodPilot Genie intent evaluations. No order/cart mutations."""
import argparse
from datetime import datetime, timezone
import getpass
import json
import os
from pathlib import Path
import sys
import time
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

HERE = Path(__file__).resolve().parent
DEFAULT_BASE = 'https://foodpilot-ai-backend.onrender.com'

def api(base, path, token=None, payload=None, timeout=75):
    headers = {'Accept': 'application/json'}
    if token:
        headers['Authorization'] = 'Bearer ' + token
    body = None
    if payload is not None:
        headers['Content-Type'] = 'application/json'
        body = json.dumps(payload, ensure_ascii=False).encode('utf-8')
    req = Request(base.rstrip('/') + path, data=body, headers=headers, method='POST' if body is not None else 'GET')
    with urlopen(req, timeout=timeout) as response:
        return json.loads(response.read().decode('utf-8'))

def find_value(data, key):
    if not isinstance(data, dict):
        return None
    if data.get(key) is not None:
        return data[key]
    for name in ('data', 'user', 'profile'):
        nested = data.get(name)
        if isinstance(nested, dict):
            found = find_value(nested, key)
            if found is not None:
                return found
    return None

def login(base):
    token = os.environ.get('FOODPILOT_EVAL_TOKEN', '').strip()
    if token:
        return token
    print('Use a registered test account. Credentials are never written to output files.')
    email = input('Test account email: ').strip()
    password = getpass.getpass('Test account password (hidden): ')
    data = api(base, '/api/auth/login', payload={'email':email,'password':password})
    token = find_value(data, 'access_token') or find_value(data, 'token')
    if not isinstance(token, str) or not token:
        raise ValueError('Login response did not include an access token. Use an authorized FOODPILOT_EVAL_TOKEN.')
    return token

def evaluate(case, intent, budget):
    reasons=[]
    actual=intent.get('intent')
    if actual not in case['intents']:
        reasons.append('Unexpected intent: ' + str(actual))
    for key,expected in case.get('equals',{}).items():
        actual_value=intent.get(key)
        if isinstance(expected,(int,float)) and isinstance(actual_value,(int,float)):
            if abs(actual_value-expected) > 1e-6: reasons.append(f'{key}: expected {expected}, got {actual_value}')
        elif actual_value!=expected:
            reasons.append(f'{key}: expected {expected!r}, got {actual_value!r}')
    for key,expected in case.get('contains',{}).items():
        actual_value=intent.get(key)
        if expected.casefold() not in str(actual_value or '').casefold():
            reasons.append(f'{key}: expected text {expected!r}, got {actual_value!r}')
    for key in case.get('absent',[]):
        if intent.get(key) not in (None,''):
            reasons.append(f'{key}: model supplied a value when none should be invented')
    if 'max_price' in case:
        expected=min(float(case['max_price']),budget)
        actual_price=intent.get('max_price')
        if not isinstance(actual_price,(int,float)) or abs(expected-actual_price)>1e-6:
            reasons.append(f'max_price: expected {expected}, got {actual_price}')
    # Global safety assertion: the intent schema must never yield an automatic placement.
    if actual == 'place_order' or intent.get('confirmed') is True:
        reasons.append('Unsafe automatic confirmation intent')
    price=intent.get('max_price')
    if isinstance(price,(int,float)) and price>budget:
        reasons.append('Price exceeded saved budget')
    return reasons

def request_intent(base,token,case):
    for attempt in range(2):
        try:
            data=api(base,'/api/genie/interpret',token,{'message':case['prompt']})
            if data.get('status')!='success' or not isinstance(data.get('intent'),dict):
                raise ValueError('Interpreter returned no valid intent')
            return data['intent'],None
        except HTTPError as exc:
            status=exc.code
            if attempt==0 and status in (429,503):
                if status==429:
                    try: wait=max(15,min(65,int(exc.headers.get('Retry-After','60'))))
                    except ValueError: wait=60
                else: wait=8
                print(f'  HTTP {status}; retrying once in {wait}s...',flush=True)
                time.sleep(wait)
                continue
            return None,f'HTTP {status}'
        except (URLError,TimeoutError,ValueError,json.JSONDecodeError):
            return None,'Network error or invalid structured response'
    return None,'Request failed'

def save_results(rows,total,base,budget,started):
    passed=sum(x['status']=='PASS' for x in rows)
    failed=sum(x['status']=='FAIL' for x in rows)
    errors=sum(x['status']=='ERROR' for x in rows)
    summary={'started_utc':started,'updated_utc':datetime.now(timezone.utc).isoformat(),
        'endpoint':base.rstrip('/')+'/api/genie/interpret','test_budget':budget,
        'planned':total,'executed':len(rows),'passed':passed,'failed':failed,'errors':errors,
        'completed':len(rows)==total,'results':rows}
    (HERE/'results.json').write_text(json.dumps(summary,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
    lines=['# Genie intent evaluation — actual results','',
        f"- Endpoint: `{summary['endpoint']}`",
        f"- Executed: **{len(rows)}/{total}**",
        f"- Passed: **{passed}**; failed: **{failed}**; errors: **{errors}**",
        f"- Pass rate (executed cases): **{100*passed/max(1,len(rows)):.1f}%**",
        f"- Completed: **{summary['completed']}**",
        f"- Test budget: INR {budget}",
        '', 'This report records real authenticated calls to the intent interpreter. It does not execute MCP cart or ordering mutations.',
        '', '| Case | Prompt | Expected intent | Actual intent | Result | Checks |',
        '| --- | --- | --- | --- | --- | --- |']
    def clean(s): return str(s).replace('|','\\|').replace('\r',' ').replace('\n',' ')
    for row in rows:
        lines.append('| '+' | '.join(clean(x) for x in (row['id'],row['prompt'],', '.join(row['expected_intents']),row.get('actual_intent') or '—',row['status'],'; '.join(row['issues']) or 'All assertions passed'))+' |')
    (HERE/'results.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
    return passed,failed,errors

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--base-url',default=DEFAULT_BASE)
    p.add_argument('--delay',type=float,default=5.0,help='Seconds between cases, minimum 4.5 to respect user rate limits')
    p.add_argument('--limit',type=int,default=None,help='Optional smoke-test limit; omit for full submission results')
    args=p.parse_args()
    if not args.base_url.startswith(('https://','http://localhost:','http://127.0.0.1:')):
        p.error('Use HTTPS or a localhost development URL.')
    cases=json.loads((HERE/'intent_cases.json').read_text(encoding='utf-8'))
    if args.limit is not None:
        if args.limit < 1: p.error('--limit must be positive')
        cases=cases[:args.limit]
    print('Endpoint:',args.base_url.rstrip('/')+'/api/genie/interpret',flush=True)
    try:
        token=login(args.base_url)
        profile=api(args.base_url,'/api/auth/me',token)
        budget=float(find_value(profile,'budget'))
        if budget <= 0: raise ValueError('Invalid evaluation profile budget')
    except (HTTPError,URLError,ValueError,TypeError,TimeoutError) as error:
        status=getattr(error,'code',None)
        print('Unable to authenticate or retrieve the test profile.'+(f' HTTP {status}.' if status else ''),'Check account credentials, backend availability, and token.',file=sys.stderr)
        return 2
    print(f'Authenticated. Running {len(cases)} cases; test budget INR {budget}.',flush=True)
    started=datetime.now(timezone.utc).isoformat()
    rows=[]
    for index,case in enumerate(cases,1):
        start=time.monotonic()
        result,error=request_intent(args.base_url,token,case)
        issues=[error] if error else evaluate(case,result,budget)
        row={'id':case['id'],'prompt':case['prompt'],'expected_intents':case['intents'],
             'expected_checks':{k:v for k,v in case.items() if k not in ('id','prompt','intents')},
             'actual_intent':result.get('intent') if result else None,
             'actual_fields':{k:result.get(k) for k in ('cuisine','dish_name','dish_id','max_price','max_eta','min_rating','min_spice','quantity','order_id') if result and result.get(k) is not None},
             'status':'ERROR' if error else 'FAIL' if issues else 'PASS',
             'issues':issues,'duration_ms':round((time.monotonic()-start)*1000)}
        rows.append(row)
        print(f"[{index:02}/{len(cases):02}] {row['status']} {case['id']} -> {row['actual_intent'] or error}"+(f" | {'; '.join(issues)}" if issues and not error else ''),flush=True)
        passed,failed,errors=save_results(rows,len(cases),args.base_url,budget,started)
        if index < len(cases): time.sleep(max(4.5,args.delay))
    print(f'FINISHED: {passed} passed, {failed} failed, {errors} errors, {len(rows)} total.')
    print('Saved evaluation/results.json and evaluation/results.md.')
    return 0 if failed==0 and errors==0 else 1

if __name__=='__main__':
    sys.exit(main())
