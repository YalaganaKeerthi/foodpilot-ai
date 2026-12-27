<div align="center">

# FoodPilot AI — Twiggy Genie

### Smarter choices. Safer meals.

**Safety-aware conversational food ordering over MCP**

![React](https://img.shields.io/badge/Frontend-React-61DAFB?logo=react&logoColor=black)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![MCP](https://img.shields.io/badge/Protocol-MCP-24292F)
![Gemini](https://img.shields.io/badge/AI-Gemini-4285F4)

[Live Demo](https://foodpilot-ai-virid.vercel.app/) · [API Docs](https://foodpilot-ai-backend.onrender.com/docs) · [Architecture](ARCHITECTURE.md) · [Evaluation Report](evaluation/dataset-e2e.md)

**Individual submission | Twiggy Genie AI Engineer Build Challenge**

</div>

---

## 1. Project overview

A safety-aware, conversational food ordering prototype for the Twiggy Genie AI Engineer Build Challenge. Users discover meals, manage their cart and explicitly confirm demo orders through a web assistant or an authenticated remote MCP client. The backend uses the supplied restaurant/dish dataset across six Indian cities; it does not process real payments or deliveries.

### Key innovations

| Feature | What makes it useful |
| --- | --- |
| **Twiggy Genie** | Converts natural-language requests into structured food discovery and ordering actions. |
| **SafePlate** | Enforces dietary and declared-allergen constraints in backend logic, not just model prompts. |
| **Remote MCP integration** | Exposes ten authenticated tools to compatible external AI clients. |
| **Smart recommendations** | Smart Balance, Budget Saver, Express Delivery and Top Rated modes reorder eligible results. |
| **Transparent execution** | Shows actual tool arguments, status and duration. |
| **Confirmation-first checkout** | Separates preview from placement and requires explicit approval. |
| **Accessible experience** | Voice input, opt-in speech, language preferences and theme options. |

## Contents

- [Live demo and reviewer access](#2-live-demo-and-reviewer-access)
- [Architecture and stack](#3-architecture-and-stack)
- [MCP integration](#4-mcp-required-automated-test-contract)
- [REST API reference](#5-rest-api-reference)
- [Feature status](#6-feature-status)
- [Local setup](#7-local-setup)
- [Evaluations and tests](#8-evaluations-and-tests)
- [Safety and limitations](#9-safety-limitations-and-trade-offs)
- [AI usage log](#10-ai-usage-log)
- [Developer](#11-developer)

---

## 2. Live demo and reviewer access

| Resource | Link |
| --- | --- |
| Web app | [FoodPilot AI](https://foodpilot-ai-virid.vercel.app/) |
| Test account | [Login → Try Evaluation Mode](https://foodpilot-ai-virid.vercel.app/login) |
| MCP Console | [Technical view after sign-in](https://foodpilot-ai-virid.vercel.app/mcp) |
| Backend health | [Health endpoint](https://foodpilot-ai-backend.onrender.com/api/health) |
| REST reference | [FastAPI Swagger UI](https://foodpilot-ai-backend.onrender.com/docs) |
| MCP endpoint | `https://foodpilot-ai-backend.onrender.com/mcp` |
| Source | [GitHub](https://github.com/YalaganaKeerthi/foodpilot-ai) |

The free Render service may take time to wake from idle. Wait for the health endpoint and retry. A fresh evaluation account is preferable to sharing a personal login or token.

### Try the application in five steps

1. Open the live app and choose **Try Evaluation Mode**, or register a test account. Use a Bengaluru vegetarian profile, a peanut allergy and a budget of INR 500.
2. In **Twiggy Genie**, ask: `Find spicy vegetarian food under 300 rupees, delivered within 30 minutes, without peanuts.` Review the tool trace and SafePlate results.
3. Select an eligible dish and add it to the cart. Request the order preview; no order is placed at this stage.
4. Review the cart and explicitly confirm only if you want the demo order placed. Track it in My Orders or request cancellation if eligible.
5. Try voice input, Read aloud, Hinglish (`Mujhe 300 rupaye ke andar veg food suggest karo`), or the time-aware suggestion on a new chat.

Results depend on the saved profile, availability and catalog coverage. An empty result can be correct when no dish meets every constraint.

---

## 3. Architecture and stack

```mermaid
flowchart TD
    Web[React Genie web app] --> Intent[FastAPI / Gemini intent interpretation]
    Web --> MCP[Authenticated Streamable HTTP MCP]
    External[Compatible external AI client] --> MCP
    Web --> REST[FastAPI REST]
    MCP --> Logic[Shared commerce, cart and order logic]
    REST --> Logic
    Logic --> Safety[SafePlate and confirmation checks]
    Logic --> DB[(Supabase PostgreSQL)]
```

### Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, Lucide React |
| Backend | Python, FastAPI, SQLAlchemy |
| Database | Supabase PostgreSQL |
| AI and protocol | Gemini, official Python MCP SDK |
| Authentication | JWT bearer tokens, Argon2 password hashing |
| Deployment | Vercel, Render |

The model interprets a request into structured intent. The server enforces user identity, menu filters, dietary/allergen constraints, cart safety, budget and order confirmation. Restaurant/menu data is not trusted to override these checks. See [ARCHITECTURE.md](ARCHITECTURE.md) for the detailed diagram, data model and trade-offs.

### Ordering workflow

```mermaid
flowchart TD
    A[Food request] --> B[Interpret intent and load profile]
    B --> C[Search and apply safety filters]
    C --> D[Review eligible dishes]
    D --> E[Add selected dish to cart]
    E --> F[Validate cart and preview order]
    F --> G{Explicit approval?}
    G -->|Yes| H[Revalidate and place demo order]
    G -->|No| I[Keep order unplaced]
    H --> J[Track or request eligible cancellation]
```

---

## 4. MCP: required automated test contract

- Transport: **Streamable HTTP**
- Remote URL: `https://foodpilot-ai-backend.onrender.com/mcp`
- Tool authentication: `Authorization: Bearer <fresh-evaluation-token>`
- Production connection, discovery and tool calls were verified with MCP Inspector.

### Obtain a fresh evaluation token

`POST /api/eval/token` creates a fresh test user with its own profile and returns a bearer token. Supported diets are `veg`, `jain`, `eggetarian` and `nonveg`.

**Windows CMD**

```cmd
curl.exe -X POST "https://foodpilot-ai-backend.onrender.com/api/eval/token" -H "Content-Type: application/json" -d "{\"diet\":\"veg\",\"allergens\":[\"peanut\"],\"city\":\"Bengaluru\",\"budget\":500}"
```

**Bash**

```bash
curl -X POST 'https://foodpilot-ai-backend.onrender.com/api/eval/token' \
  -H 'Content-Type: application/json' \
  --data '{"diet":"veg","allergens":["peanut"],"city":"Bengaluru","budget":500}'
```

Expected response shape (not a real credential):

```json
{"token":"<fresh-evaluation-token>"}
```

In MCP Inspector or another compatible client, configure the remote URL and bearer authorization, discover tools (`tools/list`) and call `get_user_profile` to confirm the supplied profile. Keep tokens private. Browser-based local clients may require an authorized origin; do not disable host/origin validation.

| MCP tool | Function |
| --- | --- |
| `search_restaurants` | Search open restaurants in the authenticated user's city. |
| `get_menu` | Retrieve a restaurant menu with safety information; safe-only by default. |
| `add_to_cart` | Add a dish after backend safety and quantity checks. |
| `view_cart` | Return the current user's cart and budget/safety information. |
| `preview_order` | Validate the cart and issue an expiring confirmation ID. Does not place an order. |
| `place_order` | Require valid user-owned confirmation ID and explicit approval; additional approval above INR 2,000. |
| `track_order` | Retrieve the authenticated user's order status. |
| `cancel_order` | Cancel an eligible owned order after explicit approval. |
| `search_food` | Additional personalized dish discovery with supported filters and pagination. |
| `get_user_profile` | Additional authenticated profile lookup. |

---

## 5. REST API reference

The backend exposes 23 REST route declarations in addition to the MCP transport. See [Swagger UI](https://foodpilot-ai-backend.onrender.com/docs) for request schemas and authentication requirements.

| Method | Path |
| --- | --- |
| `POST` | `/api/auth/register` |
| `POST` | `/api/auth/login` |
| `GET` | `/api/auth/me` |
| `PUT` | `/api/auth/profile` |
| `POST` | `/api/eval/token` |
| `GET` | `/api/restaurants` |
| `GET` | `/api/restaurants/{restaurant_id}/menu` |
| `GET` | `/api/search` |
| `POST` | `/api/cart/add` |
| `GET` | `/api/cart` |
| `PUT` | `/api/cart/{dish_id}` |
| `DELETE` | `/api/cart/{dish_id}` |
| `DELETE` | `/api/cart` |
| `POST` | `/api/orders/preview` |
| `POST` | `/api/orders/confirm` |
| `GET` | `/api/orders` |
| `GET` | `/api/orders/{order_id}` |
| `GET` | `/api/orders/{order_id}/track` |
| `POST` | `/api/orders/{order_id}/cancel` |
| `POST` | `/api/genie/interpret` |
| `POST` | `/api/genie/interpret/stream` |
| `GET` | `/api/health` |
| `GET` | `/` |

---

## 6. Feature status

| Area | Current implementation |
| --- | --- |
| M1 Authentication/profile | Registration, login, diet, allergens, address, city, budget and user-scoped data access. |
| M2 Commerce | Seeded catalog, cuisine/diet/price/rating/ETA filters, cart, order simulator and closed-restaurant restrictions. |
| M3 MCP | Ten remote tools, typed input constraints, bearer authorization and JSON dictionary results. Real client tested; fully specified per-tool output models are not claimed. |
| M4 Genie | Structured intent interpretation, bounded context, clarifying questions, pagination follow-ups, preview and explicit confirmation. Some multi-turn edits remain limited. |
| M5 Guardrails | Backend allergy/diet, budget, quantity, availability and ownership checks. Confirmation IDs expire after five minutes, cannot be reused and require revalidation if details change. Extra approval is required above INR 2,000. |
| M6 Evaluation | Reproducible intent and supplied-dataset workflow scripts; measured results and limitations below. |
| G1 Progress and trace | Processing events and actual tool arguments, status and duration; full model-token streaming is not claimed. |
| G2/G3 Memory and tracking | Saved preferences, bounded chat context, tracking and refresh; not a full past-order preference-learning system or pushed delivery-status stream. |
| Bonus | Browser voice input and opt-in speech output manually verified; Hinglish search input verified; multilingual conversation support and India-time meal suggestions. |
| Additional UX | SafePlate analysis, Smart Balance/Budget Saver/Express Delivery/Top Rated ranking, Light/Dark/System themes, accessibility settings, result pagination and reviewer MCP Console. |

Group ordering and weather suggestions are not implemented. Interface localization covers English, Telugu and Hindi; 12 conversation-language choices are available, with browser-dependent speech support. Not every language combination is independently tested.

---

## 7. Local setup

Prerequisites: Python, Node.js/npm, Git, a PostgreSQL or Supabase development database and a Gemini API key for natural-language interpretation.

### Clone the repository

```bash
git clone https://github.com/YalaganaKeerthi/foodpilot-ai.git
cd foodpilot-ai
```

### Repository structure

```text
foodpilot-ai/
├── backend/          # API, MCP, authentication and safety logic
├── frontend/         # React web application and test runners
├── dataset/          # Supplied restaurant, dish and intent data
├── evaluation/       # Evaluation scripts and reports
├── ARCHITECTURE.md   # System design, data model and trade-offs
└── README.md         # Setup and reviewer guide
```

### Backend

```bash
cd backend
python -m venv venv
```

Activate on Windows CMD with `venv\Scripts\activate.bat`, or on Linux/macOS with `source venv/bin/activate`.

```bash
pip install -r requirements.txt
```

Copy `backend/.env.example` to `backend/.env`. Set your own database URL, JWT secret, Gemini key, and trusted origin/host settings as documented in the template. Never commit real credentials.

Initialize/seed a **new development database only** and start the API from the backend directory:

```bash
python seed_database.py
python -m uvicorn main:app --host 127.0.0.1 --port 8001
```

API docs: `http://localhost:8001/docs`. Never seed/reset a production database unintentionally.

### Frontend

In a separate terminal from the repository root:

```bash
cd frontend
npm install
```

Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL=http://localhost:8001` for local development. Ensure the local backend permits the exact frontend origin. For a deployment build, use your deployed backend base URL.

```bash
npm run dev
# Production build:
npm run build
```

Open `http://localhost:5173`. The `backend/` directory contains API, MCP and safety logic, `frontend/` contains the web application, `dataset/` contains the supplied data, and `evaluation/` contains scripts/results. See [ARCHITECTURE.md](ARCHITECTURE.md) for details.

---

## 8. Evaluations and tests

### Measured workflow results at a glance

| Metric | Recorded result |
| --- | ---: |
| Supplied cases attempted | 25 of 40 |
| Task success | 64% (16 of 25) |
| Observed constraint violations | 0 |
| Failed cases | 5 |
| Errors | 4 |
| Average workflow latency | 4,059.75 ms |
| Cost | Not measured |

These are measured results from the supplied-dataset run, not hidden-test performance or a guarantee of safety.

- [Intent-only suite](evaluation/README.md): 32 independently defined interpretation cases were run separately from the organizer dataset. These are not full ordering tasks or hidden tests.
- The following generated workflow report uses the actual supplied dataset and live authenticated Genie/MCP operations. The script preserves failures, transient errors and unmeasured cost rather than inventing metrics.
- Time-suggestion boundary test: `node --test frontend/tests/timeSuggestions.test.mjs` from the repository root.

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

---

## 9. Safety, limitations and trade-offs

- On every mutation the server checks the authenticated user's data and relevant safety constraints. Checkout revalidates safety, budget and snapshot consistency. A confirmation ID is not an authorization to bypass those checks.
- Allergen checks depend on declared ingredient information. They do not guarantee absence of cross-contact or undisclosed allergens; inspect ingredients before confirming.
- Recommendation modes reorder eligible returned matches; pagination retrieves additional pages rather than repeating results. Searches may return no eligible dishes.
- Free hosting, external model availability and API throttling can cause delays or errors. Order previews are demo operations; there is no real payment or restaurant delivery integration.
- The 25-case evaluation does not establish private hidden-test performance. Direct MCP allergen rejection and fabricated-confirmation rejection were observed; independent injection, all high-value confirmation scenarios and all hidden tasks remain unverified. Cost was not measured in the supplied-dataset run.
- Browser speech services and device voice availability vary. Voice transcripts are reviewable drafts, never automatic confirmations. Data may be processed by the browser's speech provider.

---

## 10. AI usage log

AI assistance was used and is disclosed below; the project is not presented as an entirely unaided implementation.

| Area | AI assistance | Developer verification |
| --- | --- | --- |
| Planning | ChatGPT helped organize development phases, architecture, data model and tool/security design. | Reviewed the approach and configured the project. |
| Implementation | ChatGPT helped draft and revise code and patches for backend/frontend, UI, Genie, language/voice, pagination and time suggestions. | Applied changes, ran builds, inspected behavior and managed the repository. |
| Debugging/deployment | ChatGPT provided diagnostics and suggested Git, Vercel, Render, configuration and error-recovery steps. | Executed local commands and verified deployment and MCP connectivity. |
| Evaluation/documentation | ChatGPT helped develop test runners, interpret actual failures and draft README/architecture updates. | Ran live checks and evaluations, tested the browser and MCP Inspector, and recorded real outcomes including errors. |

At runtime the Gemini model interprets natural language; backend code remains responsible for auth, validation and confirmation. Reproduce the documented tests rather than assuming AI-generated code is correct.

---

## 11. Developer

**Keerthi Yalagana** — B.Tech Electronics and Communication Engineering, Shri Vishnu Engineering College for Women, Bhimavaram. Individual submission for the Twiggy Genie AI Engineer Build Challenge.

[GitHub profile](https://github.com/YalaganaKeerthi)

---

<div align="center">

**FoodPilot AI — Smarter choices. Safer meals.**

</div>
