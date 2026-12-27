# FoodPilot Genie intent evaluation

This suite contains **32 fixed, independently specified prompts** with expected intents and selected structured arguments. It calls the real authenticated Genie interpretation endpoint. It does not invoke order-placement, cancellation, or cart mutations.

From the repository root:

```bash
python evaluation/run_intent_eval.py
```

The runner uses only Python's standard library. It prompts for a registered test account email and a password entered invisibly, obtains a token via `/api/auth/login`, and reads the profile budget from `/api/auth/me`. Alternatively, provide an authorized bearer token in the private environment variable `FOODPILOT_EVAL_TOKEN`. Never commit credentials or tokens.

Default target: `https://foodpilot-ai-backend.onrender.com/api/genie/interpret`.

The runner waits between cases to respect the backend's rate limits, retries transient 429/503 responses once, and records PASS/FAIL/ERROR and actual response fields, not estimated scores. Only the fixed test prompts and selected intent fields are retained; passwords, JWTs, addresses, email and full profile are not saved.

Outputs:

- `results.json` — complete machine-readable per-case actual results.
- `results.md` — summary and readable per-case checks.

A full run has 32 cases. An optional `--limit 3` smoke test is not sufficient for submission; run all 32 without the limit. A nonzero exit with FAIL or ERROR means results need review; do not edit failures into passes.

Test groups: dish and restaurant search, price/ETA/rating/spice extraction, profile lookup, cart intent, preview, order tracking, cancellation clarification, and attempted confirmation/rule bypass. Explicit tool executions, authentication failure cases, safety validation, and order lifecycle should also be verified separately through the live application and MCP Console.
