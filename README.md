

\# FoodPilot AI



\### Smarter Choices. Safer Meals.



FoodPilot AI is an intelligent food ordering platform designed to enable

personalized, safety-aware food discovery and ordering through AI assistants

using the Model Context Protocol (MCP).



Built for the Twiggy Genie AI Engineer Build Challenge.



\## Project Overview



FoodPilot AI combines food discovery, dietary preferences, allergen

validation, budget-aware recommendations, cart management and order

execution into a unified platform.



The project enables AI assistants to interact with food ordering services

through structured MCP tools while maintaining user control and safety.



\## Key Features



\- AI-powered food ordering interface

\- MCP-based food ordering tools

\- Restaurant and dish discovery

\- Personalized dietary preferences

\- Allergen conflict detection

\- Budget-aware food selection

\- Cart management

\- Explicit order confirmation

\- Order tracking and cancellation

\- JWT-based authentication

\- Evaluation mode for reviewers

\- Responsive React frontend



\## Technology Stack



| Layer | Technology |

|---|---|

| Frontend | React, Vite, Tailwind CSS |

| Backend | Python, FastAPI |

| Database | PostgreSQL |

| ORM | SQLAlchemy |

| AI Integration | Model Context Protocol (MCP) |

| Authentication | JWT, Argon2 |

| API Communication | Axios, REST APIs |

| Icons | Lucide React |

| Version Control | Git, GitHub |



\## System Architecture



```mermaid

flowchart TD

&#x20;   A\[User] --> B\[React Frontend]

&#x20;   C\[External AI Assistant] --> D\[MCP Server]

&#x20;   B --> E\[FastAPI Backend]

&#x20;   D --> F\[Shared Business Logic]

&#x20;   E --> F

&#x20;   F --> G\[Food Safety Validation]

&#x20;   F --> H\[Cart and Order Management]

&#x20;   F --> I\[Restaurant and Dish Discovery]

&#x20;   G --> J\[(PostgreSQL)]

&#x20;   H --> J

&#x20;   I --> J

```



\## Project Structure



```text

foodpilot-ai/

├── backend/

│   ├── auth.py

│   ├── cart.py

│   ├── commerce.py

│   ├── database.py

│   ├── delivery.py

│   ├── main.py

│   ├── mcp\_server.py

│   ├── orders.py

│   ├── safety.py

│   ├── seed\_database.py

│   ├── requirements.txt

│   └── .env.example

├── dataset/

│   ├── dishes.csv

│   ├── dishes.json

│   ├── restaurants.csv

│   ├── restaurants.json

│   ├── intents.json

│   └── README.md

├── frontend/

│   ├── public/

│   ├── src/

│   │   ├── components/

│   │   ├── context/

│   │   ├── hooks/

│   │   ├── pages/

│   │   ├── routes/

│   │   ├── services/

│   │   └── utils/

│   ├── package.json

│   └── .env.example

├── .gitignore

├── openapi.json

└── README.md

```



\## Local Installation



\### Prerequisites



\- Python

\- Node.js and npm

\- PostgreSQL

\- Git



\### Backend Setup



Navigate to the backend directory:



```bash

cd backend

python -m venv venv

```



Activate the virtual environment on Windows:



```cmd

venv\\Scripts\\activate

```



For Linux or macOS:



```bash

source venv/bin/activate

```



Install dependencies:



```bash

pip install -r requirements.txt

```



Create a `.env` file using `.env.example` as a reference.



Configure the PostgreSQL connection and generate a secure JWT secret.



Initialize and seed the database:



```bash

python seed\_database.py

```



Start the FastAPI backend:



```bash

uvicorn main:app --host 0.0.0.0 --port 8000

```



API documentation:



http://localhost:8000/docs



\### Frontend Setup



Open a separate terminal:



```bash

cd frontend

npm install

```



Create a `.env` file using the frontend `.env.example` configuration.



Start the development server:



```bash

npm run dev

```



Open:



http://localhost:5173



\### Production Build



```bash

npm run lint

npm run build

```



\## Authentication



FoodPilot AI supports:



\- Regular user registration

\- Email and password authentication

\- Evaluation mode

\- JWT-based session management

\- Protected application routes

\- Logout and local token removal



Evaluation mode allows reviewers to access the application without

creating a regular account.



\## Food Safety



FoodPilot AI incorporates safety-aware ordering through:



\- Vegetarian, Jain, eggetarian and non-vegetarian preferences

\- Allergen conflict detection

\- Budget validation

\- Cart safety checks

\- Explicit confirmation before order placement

\- Explicit confirmation before order cancellation



Safety checks depend on the accuracy and completeness of the

available food and allergen data.



\## MCP Integration



The MCP server is designed to expose structured food ordering

capabilities to compatible external AI assistants.



The supported workflows include:



\- User profile retrieval

\- Food discovery

\- Dietary safety validation

\- Cart management

\- Order placement

\- Order status retrieval

\- Order cancellation



Detailed MCP connection instructions will be added after deployment.



\## Security



\- Password hashing using Argon2

\- JWT-based authentication

\- Backend authorization checks

\- Protected frontend routes

\- Environment-based secret configuration

\- Sensitive files excluded from version control

\- Explicit confirmation for order operations



\## Current Development Status



\- Backend implementation: Completed

\- Database integration: Completed

\- MCP tools: Implemented

\- Frontend authentication: Implemented

\- Frontend functional integration: In progress

\- Cloud deployment: Pending

\- End-to-end testing: In progress



\## Developer



\*\*Keerthi Yalagana\*\*



B.Tech - Electronics and Communication Engineering



Shri Vishnu Engineering College for Women



Developed as an individual submission for the Twiggy Genie

AI Engineer Build Challenge.



