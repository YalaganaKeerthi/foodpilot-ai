
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.security import HTTPAuthorizationCredentials
from starlette.concurrency import run_in_threadpool

from config import APP_ENV, CORS_ORIGINS

from orders import router as orders_router
from cart import router as cart_router
from commerce import router as commerce_router
from auth import router as auth_router
from genie import router as genie_router

from auth import get_current_user
from mcp_server import mcp


# =====================================
# MCP SESSION MANAGEMENT
# =====================================

mcp_app = mcp.streamable_http_app()


@asynccontextmanager
async def lifespan(app: FastAPI):

    async with mcp.session_manager.run():

        print("FoodPilot MCP Server started successfully")
        print(f"Application environment: {APP_ENV}")

        yield

        print("FoodPilot MCP Server shutting down")


# =====================================
# FASTAPI APPLICATION
# =====================================

app = FastAPI(
    title="FoodPilot AI",
    description=(
        "Intelligent and safety-aware "
        "food ordering platform"
    ),
    version="1.0.0",
    lifespan=lifespan
)


# =====================================
# MCP ENDPOINT AUTHENTICATION
# =====================================

@app.middleware("http")
async def authenticate_mcp(request: Request, call_next):

    path = request.url.path

    if path == "/mcp" or path.startswith("/mcp/"):

        authorization = request.headers.get(
            "authorization", ""
        )

        scheme, _, token = authorization.partition(" ")

        if scheme.lower() != "bearer" or not token.strip():

            return JSONResponse(
                status_code=401,
                content={
                    "detail": "Bearer authentication is required"
                },
                headers={
                    "WWW-Authenticate": "Bearer"
                }
            )

        credentials = HTTPAuthorizationCredentials(
            scheme="Bearer",
            credentials=token.strip()
        )

        try:

            await run_in_threadpool(
                get_current_user,
                credentials
            )

        except HTTPException as error:

            return JSONResponse(
                status_code=error.status_code,
                content={
                    "detail": error.detail
                },
                headers={
                    "WWW-Authenticate": "Bearer"
                }
            )

    return await call_next(request)


# =====================================
# EXISTING REST API ROUTERS
# =====================================

app.include_router(auth_router)
app.include_router(commerce_router)
app.include_router(cart_router)
app.include_router(orders_router)
app.include_router(genie_router)


# =====================================
# HOME AND HEALTH ENDPOINTS
# =====================================

@app.get("/")
def home():

    return {
        "application": "FoodPilot AI",
        "status": "Running",
        "message": "Welcome to FoodPilot AI"
    }


@app.get("/api/health")
def health_check():

    return {
        "status": "healthy"
    }


# =====================================
# ENVIRONMENT-BASED CORS CONFIGURATION
# =====================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=False,
    allow_methods=[
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ],
    allow_headers=[
        "Authorization",
        "Content-Type",
        "Accept",
        "MCP-Protocol-Version",
        "Mcp-Session-Id",
        "Last-Event-ID"
    ],
    expose_headers=[
        "Mcp-Session-Id",
        "MCP-Protocol-Version",
        "WWW-Authenticate"
    ],
    max_age=600
)


# =====================================
# MOUNT MCP SERVER
# =====================================

app.mount("/", mcp_app)
