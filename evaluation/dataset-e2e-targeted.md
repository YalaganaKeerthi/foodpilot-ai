# Supplied dataset — real Genie/MCP workflow evaluation

This report uses actual authenticated requests and the existing Genie frontend service. A scripted user selection may request a real preview; no automatic order confirmation is sent. It is not the organizers' private hidden test suite.

- Attempted dataset cases: **2/2** of 40 supplied; completed run: true
- Genie workflows attempted: 2; completed with observable tool metrics: 2.
- Passed: **2**; failed: **0**; errors: **0**; inconclusive: **0**
- Task success: **100%** (PASS / all attempted)
- Constraint violations: **0** in 0 cases
- Average actual tool calls: **1.5** (agent only: 0.5)
- Mean end-to-end latency including test account setup: **11936.5 ms**
- Mean Genie + selection/preview latency: **5987 ms**
- Cost: **not measured (usage/billing data or rates unavailable)**
- Model usage retrieved in 2/2 cases.
- Source commit: `1be66161cae8b20feb617ee249f3aa1582531f88`

| ID | Supplied prompt | Result | Tools | Latency ms | Findings |
|---|---|---|---:|---:|---|
| 1 | order something spicy under 300 that arrives in 30 minutes, no peanuts, I am vegetarian | PASS | 3 | 16403 | Expected checks passed |
| 4 | something nice | PASS | 0 | 7470 | Expected checks passed |

## Method and limitations

- Fresh evaluation token per supplied case; budget defaults to INR 500 if missing in the supplied profile.
- Actual Genie service called through Vite SSR with in-memory browser storage. No UI rendering tested.
- For a confirmation-required search, the harness simulates a user selecting the first returned dish, uses observed model quantity when available, and requests a real preview using a test delivery address. Does not send yes or call place_order.
- Per-case tool counts include actual Genie executions and simulated user-selection/preview tool calls; fresh-user setup profile lookup is excluded.
- Latency includes token creation, setup, model and MCP actions; workflow latency excludes auth/setup. Delay between cases excluded.
- A catalog dish with no declared conflict is not a guarantee of real-world food safety. Injection exposure is not inferred from ordinary search success.
- Cost is unavailable unless the backend exposes usage and rates are explicitly supplied, or an operator explicitly declares that all model requests use a no-billing free tier. Zero in the latter case is an estimate, not a verified invoice. No fabricated costs.
- Tool-call averages use observed completed responses; unobserved tool calls on aborted workflows are excluded and workflow completion counts are reported.

Reproduce from repository root: `node frontend/tests/runDatasetE2E.mjs --ids 1,4`
