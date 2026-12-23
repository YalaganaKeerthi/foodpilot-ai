
import os

from pathlib import Path
from urllib.parse import urlsplit
from dotenv import load_dotenv


load_dotenv(Path(__file__).parent / ".env")


def read_list(name, default=""):
    return list(dict.fromkeys(
        value.strip()
        for value in os.getenv(name, default).split(",")
        if value.strip()
    ))


APP_ENV = os.getenv(
    "APP_ENV", "development"
).strip().lower()


if APP_ENV not in {"development", "production"}:
    raise RuntimeError("Invalid APP_ENV")


CORS_ORIGINS = read_list(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173"
)


MCP_ALLOWED_HOSTS = read_list(
    "MCP_ALLOWED_HOSTS",
    "localhost:*,127.0.0.1:*,[::1]:*"
)


MCP_ALLOWED_ORIGINS = read_list(
    "MCP_ALLOWED_ORIGINS",
    ",".join(CORS_ORIGINS)
)


if APP_ENV == "production":

    if not CORS_ORIGINS:
        raise RuntimeError("CORS_ORIGINS is required")

    if not MCP_ALLOWED_HOSTS:
        raise RuntimeError("MCP_ALLOWED_HOSTS is required")

    for origin in CORS_ORIGINS + MCP_ALLOWED_ORIGINS:

        parsed = urlsplit(origin)

        if (
            parsed.scheme != "https"
            or not parsed.hostname
            or "*" in origin
            or parsed.path
            or parsed.query
            or parsed.fragment
            or parsed.username
            or parsed.password
        ):
            raise RuntimeError(
                "Production origins must be exact HTTPS origins"
            )

    for host in MCP_ALLOWED_HOSTS:

        if (
            "*" in host
            or "://" in host
            or "/" in host
        ):
            raise RuntimeError(
                "Production MCP hosts must be explicit hostnames"
            )
