# FoodPilot AI

**Smarter choices. Safer meals.**

FoodPilot AI is a personalized, safety-aware food ordering prototype built for the **Twiggy Genie AI Engineer Build Challenge**. It lets users discover food, manage a cart and confirm demo orders through a conversational web application or compatible external AI assistants using the Model Context Protocol (MCP).

## Live application

| Resource | Link |
| --- | --- |
| FoodPilot AI web app | [Open application](https://foodpilot-ai-virid.vercel.app/login) |
| Reviewer evaluation | [Open evaluation mode](https://foodpilot-ai-virid.vercel.app/evaluation) |
| Reviewer MCP Console | [Open after sign-in](https://foodpilot-ai-virid.vercel.app/mcp) |
| Backend health | [Health endpoint](https://foodpilot-ai-backend.onrender.com/api/health) |
| REST API documentation | [FastAPI Swagger UI](https://foodpilot-ai-backend.onrender.com/docs) |
| MCP endpoint | `https://foodpilot-ai-backend.onrender.com/mcp` |
| Source code | [GitHub repository](https://github.com/YalaganaKeerthi/foodpilot-ai) |

The backend is hosted on a free Render service. An idle service may take time to wake up; retry after the health endpoint responds.

## Quick evaluator walkthrough

1. Open the live web app and select **Try Evaluation Mode**, or register a test account.
2. Use a Bengaluru profile with vegetarian preferences, a test budget of ₹500, and a listed peanut allergy to exercise the seeded food data.
3. Open **Twiggy Genie** and ask for food under your budget. Inspect the actual MCP tool activity and SafePlate analysis.
4. Choose a recommendation mode: **Smart Balance**, **Budget Saver**, **Express Delivery**, or **Top Rated**. Search again to see ranking of returned matches.
5. Add an eligible dish to the cart. Request an order preview and review its address, cost, and safety information.
6. Place an order only through explicit confirmation. View its recorded status in **My Orders**; cancel an eligible demo order only after confirmation.
7. Open **Settings** to try appearance, language, accessibility, and Genie preferences. The dedicated **MCP Console** shows technical connection and tool information.

Example Genie prompts:

- Find vegetarian food under 500 rupees.
- Find dosa under 350 rupees.
- Show my cart.
- Prepare my order.
- Track my order with the order ID shown after confirmation.

Search results depend on the saved profile, available dataset coverage, and supported intent filters.

## Core features

| Feature | What it does |
| --- | --- |
| Twiggy Genie | Interprets natural-language requests and invokes real MCP tools; exposes tool arguments, completion status, and duration. |
| SafePlate | Uses saved dietary preferences and listed allergen information to validate food selection. Backend checks are applied again to cart and ordering operations. |
| Smart recommendations | Ranks returned eligible dishes by matching order, price, delivery estimate, or rating; optional explanation identifies why the leading option was ranked first. |
| User-controlled ordering | Cart management, budget enforcement, order preview, explicit order confirmation, tracking, and explicit cancellation. |
| Personal profile | City, address, dietary preferences, allergens, and food budget. |
| Application settings | Separate Profile and Settings pages; Light, Dark and System themes; English, Telugu and Hindi localization for Settings/navigation; text size, reduced motion, contrast settings, and persistent device preferences. |
| Evaluation experience | Test-account/evaluation access and a dedicated MCP Console for technical reviewers. |

## Feature status and bonus verification

| Requirement | Implementation / verification status |
| --- | --- |
| M1 Auth and profile | Sign-up/login, JWT bearer authentication, diet, allergens, city, address and budget implemented. User-specific cart/order authorization is enforced in code. |
| M2 Commerce API | Seeded catalog, price/diet/rating/ETA filters, cart, preview, orders, cancellation and simulated order-status lifecycle implemented. |
| M3 MCP | Remote Streamable HTTP, ten tools, typed input constraints and bearer-authenticated operations. Production connection and tool calls verified in a real MCP Inspector session; tool result payloads are JSON dictionaries. |
| M4 Genie | Natural-language interpretation, bounded conversation context, discovery follow-ups, explicit preview and confirmation, visible tool trace. Some multi-turn edits and ambiguous/unsupported requests remain limited; see evaluation. |
| M5 Guardrails | Backend revalidates cart safety/budget and confirmation ownership, expiry, reuse and extra acknowledgement for orders above INR 2,000. Direct allergen rejection and fabricated-confirmation rejection were tested. Private injection/hidden tests have not been independently passed or verified. |
| M6 Evaluations | 32 custom intent-interpretation cases were tested separately; 25 of the supplied 40 prompts were attempted through the live Genie/MCP workflow. See the measured report below; it is not a hidden-test score. |
| Streaming / tracking | Processing progress and tool activity are exposed; order tracking and refresh are implemented. Full model-token streaming and pushed delivery-status events are not claimed. |
| Voice ordering | Browser voice input fills a reviewable draft; opt-in Read aloud plays the reply. Both tested manually. Availability depends on browser/device. |
| Hinglish / languages | Mixed Romanized Hindi-English search input was manually tested with vegetarian food under INR 300. Multiple conversation-language choices are implemented; not all language combinations or Hinglish output are independently verified. |
| Time-aware suggestions | Welcome card selects breakfast/lunch/snack/dinner/late-night search using India time. Boundary tests, frontend build and live search invocation verified; a suggested dish may have no eligible results. |
| Group orders / weather | Not implemented; future scope. |

## Architecture

```mermaid
flowchart TD
    U["User"] --> W["React / Vite web app"]
    X["Compatible external AI client"] --> M["MCP endpoint /mcp"]
    W --> R["FastAPI REST endpoints"]
    W --> M
    R --> G["Genie intent interpretation"]
    R --> B["Shared business logic"]
    M --> B
    B --> S["SafePlate validation"]
    B --> C["Commerce, cart and orders"]
    S --> P[("Supabase PostgreSQL")]
    C --> P
```

The frontend interprets Genie requests through the backend and invokes structured MCP tools. Both REST and MCP operations use the backend business logic and the authenticated user's saved profile. Personalization reorders already returned eligible results; it does not override backend filters or validation.

### Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, Lucide React |
| Backend | Python, FastAPI, Uvicorn |
| Data | Supabase PostgreSQL, SQLAlchemy |
| Integration | MCP Streamable HTTP, REST, Axios |
| Authentication | JWT bearer tokens, Argon2 password hashing |
| Hosting | Vercel frontend, Render backend |

## MCP integration

- **Transport:** Streamable HTTP
- **Endpoint:** `https://foodpilot-ai-backend.onrender.com/mcp`
- **Authentication:** `Authorization: Bearer <authorized-access-token>`
- **Tools:** 10

Use a compatible MCP client that supports Streamable HTTP and bearer authentication. Register or sign in through the application, or use the documented authorized evaluation workflow. For API-based setup, the authentication operations are described in the [Swagger UI](https://foodpilot-ai-backend.onrender.com/docs); use the access token returned by the appropriate authentication operation. Keep tokens private and never place them in public source code or screenshots.

In your client's connection settings, provide the MCP endpoint and the bearer token, then discover the tools (MCP `tools/list`). Client support for remote MCP endpoints and bearer authentication varies. The app's dedicated MCP Console is an alternative for inspecting the integration. The server restricts origins; a browser client running on localhost may be denied even when the deployed web app works.

### Automated reviewer token (required contract)

The public evaluation endpoint creates a fresh test user for the supplied profile and returns a bearer token. Test users are isolated from other accounts and the seeded dataset uses demo orders, with no real payment or delivery. Do not reuse or publish tokens.

**Windows CMD:**

```cmd
curl.exe -X POST "https://foodpilot-ai-backend.onrender.com/api/eval/token" -H "Content-Type: application/json" -d "{\"diet\":\"veg\",\"allergens\":[\"peanut\"],\"city\":\"Bengaluru\",\"budget\":500}"
```

**Bash:**

```bash
curl -X POST 'https://foodpilot-ai-backend.onrender.com/api/eval/token' \
  -H 'Content-Type: application/json' \
  --data '{"diet":"veg","allergens":["peanut"],"city":"Bengaluru","budget":500}'
```

Expected response shape (placeholder, not a real token):

```json
{"token":"<fresh-evaluation-token>"}
```

Supported profile diets: `veg`, `jain`, `eggetarian`, `nonveg`. Connect an MCP client using Streamable HTTP at `https://foodpilot-ai-backend.onrender.com/mcp` and the header `Authorization: Bearer <fresh-evaluation-token>`. Discover the tools, then call `get_user_profile` to verify the test profile. The required eight commerce tool names are included in the table below, with two additional discovery/profile tools.

For a browser-only demo, use **Try Evaluation Mode** on the [login page](https://foodpilot-ai-virid.vercel.app/login) instead of a shared personal test login. A fresh test login can also be registered in the app. Render cold starts and evaluation endpoint/model rate limits may require waiting and retrying; do not bypass restrictions.

| Tool | Purpose |
| --- | --- |
| `get_user_profile` | Retrieve the authenticated user's saved preferences. |
| `search_restaurants` | Find matching restaurants. |
| `get_menu` | Retrieve a restaurant's menu. |
| `search_food` | Find dishes using supported search filters and user preferences. |
| `add_to_cart` | Add an eligible dish to the authenticated user's cart. |
| `view_cart` | View the current cart and its validation information. |
| `preview_order` | Prepare an order and return a confirmation identifier; does not place the order. |
| `place_order` | Place an order only with a valid confirmation identifier and explicit approval. |
| `track_order` | Retrieve an authorized order's status. |
| `cancel_order` | Cancel an eligible order only with explicit approval. |

The normal ordering sequence is search → select dish → add to cart → preview → explicit confirmation → placed order → track or cancel. Do not issue a placement or cancellation command until the user has reviewed and approved the action.

## Local development

### Project structure

```text
foodpilot-ai/
  backend/
    auth.py
    cart.py
    commerce.py
    database.py
    delivery.py
    genie.py
    main.py
    mcp_server.py
    orders.py
    safety.py
    seed_database.py
    requirements.txt
    .env.example
  dataset/
    restaurants.json / restaurants.csv
    dishes.json / dishes.csv
    intents.json
    README.md
  frontend/
    src/
      components/
      context/
      hooks/
      pages/
      routes/
      services/
      utils/
    package.json
    vite.config.js
    .env.example
  openapi.json
  README.md
```

### Backend

Prerequisites: Python, PostgreSQL or a Supabase project, Node.js/npm, and Git.

From the repository root:

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

```bat
venv\Scripts\activate.bat
```

On Linux/macOS, use `source venv/bin/activate`.

```bash
pip install -r requirements.txt
```

Create a backend `.env` using `.env.example` as a reference. Set the database connection URL, a unique JWT secret, and any required Genie or deployment configuration. Configure only trusted origins for browser access; do not disable MCP origin validation.

For a new development database, initialize/seed it using the project script as appropriate:

```bash
python seed_database.py
python -m uvicorn main:app --host 127.0.0.1 --port 8001
```

Never seed or reset a production database unintentionally. The local API docs are at `http://localhost:8001/docs`.

### Frontend

In a separate terminal:

```bash
cd frontend
npm install
```

For a local backend, configure `frontend/.env` with:

```dotenv
VITE_API_BASE_URL=http://localhost:8001
```

```bash
npm run dev
```

Open `http://localhost:5173`. A local backend must permit the exact development origin in its configuration.

To build the production frontend, configure `VITE_API_BASE_URL` with the deployed backend URL and run:

```bash
npm run build
```

The local Vite development proxy in the repository can be used to access the deployed REST API from the browser. MCP origin restrictions still apply; verify the remote MCP integration from the authorized deployed web application.

## Architecture and evaluation

- [Detailed architecture](ARCHITECTURE.md)
- [Intent evaluation instructions](evaluation/README.md)
- Run the 32-case live interpreter evaluation using the provided Python script. Generated results are written to `evaluation/results.json` and `evaluation/results.md`.

## Security and validation

- Argon2 password hashing and authenticated JWT sessions.
- Backend authorization checks and protected application routes.
- Environment-based secret configuration; do not commit credentials or access tokens.
- Dietary and listed-allergen checks, budget checks, validated cart quantities, and explicit confirmation for order placement and cancellation.
- Strict MCP origin/host protection.
- Safety and user approval remain mandatory regardless of recommendation mode.

### Verification checklist

- Registration, login, logout, refresh, and protected routes.
- Profile saving and persisted preferences.
- Food search using a supported city; filter and safety checks.
- Cart quantity changes, budget checks, invalid dish/quantity handling.
- Preview without placing an order; explicit confirmation and prevention of repeated confirmation.
- Order tracking and explicit cancellation.
- MCP tool discovery, actual tool execution, and authenticated requests.
- Settings persistence, recommendation ranking, keyboard accessibility, and responsive layout.
- Production build, deployment, and live application/health checks.

## Scope and limitations

- This is a challenge prototype using a seeded food dataset and recorded demo orders, not a live restaurant marketplace or payment/delivery platform.
- Food safety checks depend on available ingredient and allergen declarations; they cannot establish the absence of cross-contact or undisclosed allergens. Always verify ingredients before ordering.
- Recommendation modes rank returned matches, not the entire dataset; missing ranking metrics retain their original relative order after known metrics.
- Genie offers 12 conversation language choices: English, Telugu, Hindi, Tamil, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, Odia and Urdu. Script detection supports the listed scripts; Devanagari defaults to Hindi, and explicit language selection is recommended for Marathi or Romanized/mixed-language text. Browser dictation and opt-in reading aloud depend on available browser/device voices and speech services. Review and send the transcript manually. The app interface is still localized in the original three languages; menu names, technical tool traces and some cards/controls retain their original language. The added language templates and speech availability require live language-by-language testing. Food and restaurant searches support server-backed pagination with total counts. Generic follow-ups such as “I need more” reuse the latest search filters and avoid repeated IDs. “Show all” retrieves successive matching pages (up to 100 records per MCP call), with 24 cards per displayed page; incomplete or changed results are reported instead of claiming completeness. Dietary and allergen checks, city and budget restrictions remain in force for food search. Restaurant availability alone does not establish dish safety. Existing explicit order and cancellation confirmation controls remain authoritative.
- Email/password and evaluation authentication are implemented. Google OAuth and further integrations are future improvements.
- Settings are stored on the current device/browser; personal profile and order data are backend-managed.

## AI usage log

AI assistance was used during development. The list below records the major types of assistance rather than claiming an entirely unaided implementation.

| Area | AI assistance | Developer verification |
| --- | --- | --- |
| Planning and architecture | ChatGPT helped organize phases, data/API/MCP design and guardrail trade-offs. | Reviewed architecture and configured the local project. |
| Implementation and UX | ChatGPT helped draft, revise and generate implementation code and patches for backend/frontend, Genie, settings, pagination, voice/language and time-aware suggestions. | Applied patches, inspected changes, ran builds and tried the features. |
| Debugging and deployment | ChatGPT helped diagnose errors and suggest configuration, Git, Render and Vercel steps. | Ran commands locally, maintained the repository and verified deployed functionality. |
| Testing and documentation | ChatGPT helped construct evaluation scripts, analyze actual failures, draft fixes and prepare README/architecture documentation. | Executed live evaluations, tested MCP Inspector and confirmed browser interactions. Reported results are from actual runs, including failures and errors. |

Runtime AI: Genie uses Gemini to interpret natural-language requests into validated intents. The server, not the model, enforces authentication, cart safety, budgets and order confirmation. AI-generated implementation suggestions are not evidence of correctness until tested. The recorded workflow evaluation has limitations, including incomplete provider cost information and unverified private hidden tests.

## Developer

**Keerthi Yalagana**  
B.Tech – Electronics and Communication Engineering  
Shri Vishnu Engineering College for Women, Bhimavaram

Individual submission for the Twiggy Genie AI Engineer Build Challenge.

<!-- DATASET_E2E_START -->
## Supplied dataset workflow evaluation

A separate suite uses the organizers' actual sample intents and the live Genie service / MCP tools (the earlier 32-case intent-only suite remains separate).

- Cases: 25/40; completed run: true; passed 16, failed 5, errors 4, inconclusive 0.
- Task success: 64%; constraint violations: 0; average actual tool calls: 0.9; average workflow latency: 4059.75 ms.
- Cost: not measured (provider usage/billing data or rates unavailable).
- Report: [dataset-e2e.md](evaluation/dataset-e2e.md) · [JSON results](evaluation/dataset-e2e.json).
- Reproduce: `node frontend/tests/runDatasetE2E.mjs --limit 25` after installing frontend dependencies.
- Uses fresh test users and explicit simulated selections; stops before placing an order. Inconclusive cases are not counted as passes. This is not the private hidden test suite.
<!-- DATASET_E2E_END -->

<!-- TIME_SUGGESTIONS_START -->
### Time-aware food discovery
Genie's welcome screen recommends a meal search based on the current time in India (breakfast, lunch, evening snacks, dinner or late night). Selecting a suggestion fills the existing chat draft; it uses the same authenticated search and SafePlate checks when sent. No weather service, automatic cart mutation or automatic order placement is involved. Availability depends on the catalog and saved profile. The clock is periodically refreshed while the welcome screen is mounted.

Test: `node --test frontend/tests/timeSuggestions.test.mjs`.
<!-- TIME_SUGGESTIONS_END -->
