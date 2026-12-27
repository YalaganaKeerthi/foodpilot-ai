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
    Api->>AI: Message and saved profile with structured schema
    AI-->>Api: Candidate intent
    Api-->>Web: Validated intent with budget cap
    Web->>MCP: Permitted tool and structured arguments (JWT)
    MCP->>DB: Authenticated lookup or allowed operation
    DB-->>MCP: Actual result
    MCP-->>Web: Tool result
    Web-->>User: Readable trace and eligible food recommendations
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


## 9. Database Model and Relationships

FoodPilot AI uses Supabase PostgreSQL with seven relational tables and 63 columns. The schema was verified directly against the deployed database using PostgreSQL information_schema queries.

### Entity Relationship Diagram

```mermaid
erDiagram
    users ||--o{ cart_items : owns
    users ||--o{ order_confirmations : requests
    users ||--o{ orders : places
    restaurants ||--o{ dishes : offers
    dishes ||--o{ cart_items : selected_in
    order_confirmations ||--o| orders : authorizes
    orders ||--o{ order_items : contains
    dishes ||--o{ order_items : referenced_by
    restaurants ||--o{ order_items : supplies

    users {
        uuid id PK
        text name
        text email UK
        text password_hash
        text city
        text address
        double lat
        double lng
        text diet
        array allergens
        numeric budget
        boolean is_eval_user
        timestamptz created_at
    }

    restaurants {
        text id PK
        text name
        text city
        text cuisine
        text description
        double lat
        double lng
        numeric rating
        text open_hours
        boolean is_open
        integer price_band
    }

    dishes {
        text id PK
        text restaurant_id FK
        text name
        text veg_type
        boolean jain_friendly
        integer spice_level
        array allergens
        numeric price
        integer prep_minutes
        numeric rating
    }

    cart_items {
        uuid id PK
        uuid user_id FK
        text dish_id FK
        integer quantity
        timestamptz created_at
    }

    order_confirmations {
        uuid id PK
        uuid user_id FK
        jsonb cart_snapshot
        numeric total
        boolean requires_extra_confirmation
        boolean used
        timestamptz expires_at
        timestamptz created_at
    }

    orders {
        uuid id PK
        uuid user_id FK
        uuid confirmation_id FK, UK
        numeric total
        text delivery_address
        integer eta_minutes
        text status
        timestamptz created_at
        timestamptz cancelled_at
    }

    order_items {
        uuid id PK
        uuid order_id FK
        text dish_id FK
        text dish_name
        integer quantity
        numeric unit_price
        text restaurant_id FK
    }
```

### Table Responsibilities

| Table | Responsibility |
| --- | --- |
| users | Authentication, hashed passwords, delivery profile, dietary preferences, allergens, budget and evaluation account identification. |
| restaurants | Restaurant catalog, cuisine, location, ratings, operating hours and availability. |
| dishes | Restaurant menu items, prices, dietary classifications, allergen declarations and preparation times. |
| cart_items | User-specific dish selections and quantities before checkout. |
| order_confirmations | Cart snapshots, preview totals, expiration, additional approval requirements and confirmation reuse protection. |
| orders | Confirmed demo orders, delivery details, estimated delivery time, status and cancellation timestamps. |
| order_items | Individual ordered dishes, recorded names, quantities, unit prices and restaurant references. |

### Data Integrity and Safety

- All seven tables have an id primary key.
- Nine foreign-key relationships maintain referential integrity across users, restaurants, dishes, carts, confirmations and orders.
- Unique user emails prevent duplicate email identities.
- A unique orders.confirmation_id prevents multiple order records from referencing the same confirmation.
- Cart ownership is associated with the authenticated user.
- Confirmation snapshots support checkout consistency validation.
- Dietary, allergen, budget and approval rules are independently enforced by backend application logic.
- Password hashes and private profile information must not be exposed through public responses or logs.

### Database Design Trade-offs

| Design decision | Benefit | Trade-off |
| --- | --- | --- |
| PostgreSQL relational database | Referential integrity and transactional commerce operations | Requires database connectivity and schema management |
| UUID identifiers for user and order records | Independently generated identifiers | Larger storage and indexes than integer identifiers |
| Text identifiers for catalog records | Preserves supplied dataset identifiers | Larger keys than compact numeric identifiers |
| JSONB confirmation snapshots | Captures cart state for checkout consistency checks | Requires application-level snapshot validation |
| Recorded dish names and unit prices in order items | Preserves purchase details when catalog values change | Duplicates selected catalog information |
| Numeric monetary fields | Avoids binary floating-point representation for stored prices | Requires consistent decimal handling in application code |
| Array-based allergen storage | Simplifies representation of multiple allergens | Requires normalization and careful matching |
| Shared REST and MCP business logic | Consistent safety and authorization across interfaces | Both interfaces depend on shared backend availability |
| Managed Supabase PostgreSQL | Reduces infrastructure management | External service availability and free-tier limits |
| Seeded catalog and simulated orders | Reproducible challenge evaluation without real payments | Does not represent live restaurant inventory or fulfilment |

The data model supports the challenge prototype. Production expansion would require additional operational monitoring, migration management, payment integration and live merchant inventory synchronization.

