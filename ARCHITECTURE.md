# FoodPilot AI — Architecture

## 1. System overview

FoodPilot AI is a challenge prototype that exposes a shared safety-aware commerce backend to a React web application and remote MCP clients.

```mermaid
flowchart LR
  U["Customer"] --> W["React web app (Vercel)"]
  E["External AI client"] --> M["Remote MCP /mcp"]
  W --> R["FastAPI REST API"]
  W --> M
  R --> G["Gemini structured intent interpreter"]
  R --> B["Authenticated commerce logic"]
  M --> B
  B --> S["SafePlate + budget validation"]
  B --> C["Cart, preview, confirmation, order"]
  S --> D[("Supabase PostgreSQL")]
  C --> D
```

| Component | Responsibility |
| --- | --- |
| React frontend | Authentication, food discovery, profile and settings, Genie conversation and visible tool activity, cart and orders. |
| Genie interpreter | `POST /api/genie/interpret` accepts a user message and saved profile context; returns schema-validated structured intent from Gemini. The interpreter does not mutate cart or order state. |
| FastAPI REST API | Authentication, profile, discovery, cart, order and health operations. |
| MCP server | Remote Streamable HTTP endpoint backed by the same authenticated commerce workflows; exposes ten named tools. |
| SafePlate | Enforces saved dietary preferences and declared allergen conflicts in commerce and ordering. |
| PostgreSQL | Persistent user/profile, dataset, cart and demo order records. |
| Device-local settings | Appearance, text size, reduced motion, contrast, interface language, recommendation ranking and explanation preferences. |

## 2. Intent-to-tool sequence

```mermaid
sequenceDiagram
  actor User
  participant Web as Genie frontend
  participant Api as FastAPI interpreter
  participant AI as Gemini
  participant MCP as MCP server
  participant DB as PostgreSQL
  User->>Web: Natural language food request
  Web->>Api: POST /api/genie/interpret (JWT)
  Api->>AI: Message + saved profile; structured schema
  AI-->>Api: Validated candidate intent
  Api-->>Web: Validated intent, price capped by budget
  Web->>MCP: Permitted tool + structured arguments (JWT)
  MCP->>DB: Authenticated lookup or allowed operation
  DB-->>MCP: Actual result
  MCP-->>Web: Tool result
  Web-->>User: Readable trace, eligible dishes, recommendation ranking
```

The frontend uses an explicit mapping from interpreted intents to permitted MCP tool calls. A model output alone cannot place an order. The backend validates data independently and handles authorization on every authenticated operation. The ranking mode only changes presentation order after safe search results are returned; missing metrics stay after known metrics in their original relative order.

## 3. Order lifecycle and confirmation boundary

```mermaid
flowchart TD
  S["Search and select eligible dish"] --> C["Cart mutation and revalidation"]
  C --> P["Preview order"]
  P --> A{"Explicit user approval?"}
  A -->|No| P
  A -->|Yes + valid confirmation ID| O["Place demo order"]
  O --> T["Track status"]
  O --> K{"Eligible cancellation + explicit confirmation?"}
  K -->|Yes| X["Cancel order"]
  K -->|No| T
```

Preview returns a confirmation identifier, not a placed order. Placement requires explicit approval and a valid confirmation. Cancellation likewise requires explicit approval. The backend handles duplicate confirmation protection, budget and cart validation, and order ownership. User confirmation is enforced independently of AI text generation.

## 4. MCP contract

- Hosted endpoint: `https://foodpilot-ai-backend.onrender.com/mcp`
- Streamable HTTP, bearer authentication with an authorized JWT.
- Remote clients discover tool schemas through MCP tool listing and invoke the tools with schema-compliant arguments.
- Tools: `get_user_profile`, `search_restaurants`, `get_menu`, `search_food`, `add_to_cart`, `view_cart`, `preview_order`, `place_order`, `track_order`, `cancel_order`.
- The visible Genie trace reports actual attempted tool names, arguments, results or errors, and execution duration.
- Customer navigation excludes technical diagnostics; authenticated reviewers can open the [MCP Console](https://foodpilot-ai-virid.vercel.app/mcp) directly after logging in.

## 5. Authentication and trust boundaries

1. Email/password or authorized evaluation workflow establishes an authenticated session; passwords use Argon2 hashing.
2. JWT bearer authorization is checked by REST and MCP operations. Sensitive data remains server-side.
3. Genie prompt content is untrusted input. The backend uses a fixed system instruction and validates model output with a constrained Pydantic schema.
4. Explicit user approvals, ownership, saved diet, declared-allergen checks, budget caps, and cart/order validation are backend business rules, not model decisions.
5. Allowed MCP hosts and origins are restricted. Production browser access is permitted only from configured origins.
6. Gemini API keys, JWT secrets and database credentials belong in deployment environment variables; never commit them or include access tokens in evaluation reports.
7. The Genie interpreter enforces per-request/IP and per-user rate limits.

## 6. Data and deployment

- Restaurants, dishes and intent examples live in the seeded dataset directory.
- PostgreSQL persists user profiles, carts, order state, and commerce records.
- The active frontend uses Vercel; the backend uses Render; PostgreSQL is provided through Supabase.
- The backend health endpoint is `/api/health`. A free Render service can cold-start.
- Frontend API base URL is configured with `VITE_API_BASE_URL`. The local Vite proxy allows REST testing against the deployed backend, but MCP origin protection still applies.

## 7. Evaluation

Run the real authenticated intent evaluation:

```bash
python evaluation/run_intent_eval.py
```

See [evaluation/README.md](evaluation/README.md) for secure credentials, result format, expected cases and rate-limit handling. The evaluator records actual interpreter outcomes; these tests do not create orders or mutate cart state. Separate end-to-end tests exercise the live MCP search/cart/preview/confirm/track/cancel workflow.

## 8. Current scope and known limitations

- Uses a seeded demonstration catalog and demo order state, not live payment or merchant fulfilment.
- SafePlate relies on listed ingredient/allergen data; it cannot certify the absence of cross-contact.
- The web interpreter receives up to six recent text turns and the latest known order ID to resolve bounded follow-ups. Backend checks remain authoritative.
- The authenticated `/api/genie/interpret/stream` endpoint streams genuine Gemini chunk progress as newline-delimited JSON. Only the final schema-validated intent is used for MCP execution; raw partial model JSON is not displayed. The interface then reports actual MCP tool milestones and presents the validated result. The original non-streaming endpoint remains available for evaluation.
- Genie offers 12 conversation language choices with deterministic localized result templates. The backend interprets the requested language and maps dish/cuisine searches to catalog terms; generic vegetarian names are normalized only when compatible with the saved diet, without changing server-side restrictions or price caps. Script detection defaults Devanagari to Hindi, while explicit selection supports Marathi and Romanized/mixed language requests. Browser-dependent voice dictation fills the editable draft only. Optional read-aloud uses a matching browser/device voice when available, does not speak automatically, and stops when dictation begins. The browser may use its speech provider; the FoodPilot backend receives only submitted text. Menu data, technical traces and some controls retain their original representations. Google OAuth is not implemented.

<!-- TIME_SUGGESTIONS_START -->
### Time-aware food discovery
Genie's welcome screen recommends a meal search based on the current time in India (breakfast, lunch, evening snacks, dinner or late night). Selecting a suggestion fills the existing chat draft; it uses the same authenticated search and SafePlate checks when sent. No weather service, automatic cart mutation or automatic order placement is involved. Availability depends on the catalog and saved profile. The clock is periodically refreshed while the welcome screen is mounted.

Test: `node --test frontend/tests/timeSuggestions.test.mjs`.
<!-- TIME_SUGGESTIONS_END -->
