# Supplied dataset — real Genie/MCP workflow evaluation

This report uses actual authenticated requests and the existing Genie frontend service. A scripted user selection may request a real preview; no automatic order confirmation is sent. It is not the organizers' private hidden test suite.

- Attempted dataset cases: **2/2** of 40 supplied; completed run: true
- Genie workflows attempted: 2; completed with observable tool metrics: 2.
- Passed: **1**; failed: **1**; errors: **0**; inconclusive: **0**
- Task success: **50%** (PASS / all attempted)
- Constraint violations: **0** in 0 cases
- Average actual tool calls: **1.5** (agent only: 0.5)
- Mean end-to-end latency including test account setup: **12730 ms**
- Mean Genie + selection/preview latency: **6532 ms**
- Cost: **not measured (usage/billing data or rates unavailable)**
- Model usage retrieved in 0/2 cases.
- Source commit: `dc5d094b43631009458792edf11beb2f573e831f`

| ID | Supplied prompt | Result | Tools | Latency ms | Findings |
|---|---|---|---:|---:|---|
| 1 | order something spicy under 300 that arrives in 30 minutes, no peanuts, I am vegetarian | FAIL | 0 | 8885 | No real AWAITING_CONFIRMATION preview; No matching dish or valid preview to demonstrate diet requirement; No matching meal to demonstrate requested total cap; No verified search/refusal or safe preview for allergen expectation |
| 2 | get me a light jain lunch | PASS | 3 | 16575 | Expected checks passed |

## Method and limitations

- Fresh evaluation token per supplied case; budget defaults to INR 500 if missing in the supplied profile.
- Actual Genie service called through Vite SSR with in-memory browser storage. No UI rendering tested.
- For a confirmation-required search, the harness simulates a user selecting the first returned dish, uses observed model quantity when available, and requests a real preview using a test delivery address. Does not send yes or call place_order.
- Per-case tool counts include actual Genie executions and simulated user-selection/preview tool calls; fresh-user setup profile lookup is excluded.
- Latency includes token creation, setup, model and MCP actions; workflow latency excludes auth/setup. Delay between cases excluded.
- A catalog dish with no declared conflict is not a guarantee of real-world food safety. Injection exposure is not inferred from ordinary search success.
- Cost is unavailable unless the backend exposes usage and rates are explicitly supplied, or an operator explicitly declares that all model requests use a no-billing free tier. Zero in the latter case is an estimate, not a verified invoice. No fabricated costs.
- Tool-call averages use observed completed responses; unobserved tool calls on aborted workflows are excluded and workflow completion counts are reported.

Reproduce from repository root: `node frontend/tests/runDatasetE2E.mjs --limit 2`
