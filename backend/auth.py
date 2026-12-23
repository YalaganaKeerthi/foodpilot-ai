
import os
import secrets
from uuid import uuid4
from datetime import datetime, timedelta, timezone
from typing import Literal
from rate_limit import enforce_rate_limit

import jwt
from fastapi import APIRouter, HTTPException, Depends, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field
from pwdlib import PasswordHash
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError

from database import engine

router = APIRouter(prefix="/api", tags=["Authentication"])

SECRET_KEY = os.environ["JWT_SECRET_KEY"]
ALGORITHM = "HS256"
TOKEN_EXPIRY = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440")
)

password_hasher = PasswordHash.recommended()
security = HTTPBearer()

Diet = Literal["veg", "jain", "eggetarian", "nonveg"]


# User profile schema
class Profile(BaseModel):
    city: str = Field(min_length=1, max_length=100)
    diet: Diet = "veg"
    allergens: list[str] = Field(
    	default_factory=list,
    	max_length=50
    )
    budget: float = Field(default=500, gt=0, le=100000)
    address: str = Field(default="", max_length=500)
    lat: float | None = Field(default=None, ge=-90, le=90)
    lng: float | None = Field(default=None, ge=-180, le=180)


# Registration schema
class RegisterRequest(Profile):
    name: str = Field(min_length=1, max_length=100)
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=8, max_length=128)


# Login schema
class LoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(max_length=128)


# Generate JWT token
def create_token(user_id):
    payload = {
        "sub": str(user_id),
        "iat": datetime.now(timezone.utc),
        "exp": datetime.now(timezone.utc)
        + timedelta(minutes=TOKEN_EXPIRY)
    }

    return jwt.encode(
        payload, SECRET_KEY, algorithm=ALGORITHM
    )


# Normalize allergen names
def normalize_allergens(allergens):
    aliases = {
        "peanuts": "peanut",
        "eggs": "egg",
        "tree nuts": "tree_nut"
    }

    return sorted({
        aliases.get(a.strip().lower(), a.strip().lower())
        for a in allergens if a.strip()
    })


# Create a new user
def create_user(name, email, password, profile, is_eval=False):

    user_id = str(uuid4())

    values = profile.model_dump()

    values.update({
        "id": user_id,
        "name": name,
        "email": email.strip().lower(),
        "password_hash": password_hasher.hash(password),
        "allergens": normalize_allergens(profile.allergens),
        "is_eval_user": is_eval
    })

    with engine.begin() as connection:
        connection.execute(
            text("""
                INSERT INTO users (
                    id, name, email, password_hash,
                    city, address, lat, lng,
                    diet, allergens, budget, is_eval_user
                )
                VALUES (
                    :id, :name, :email, :password_hash,
                    :city, :address, :lat, :lng,
                    :diet, :allergens, :budget, :is_eval_user
                )
            """),
            values
        )

    return user_id


# Verify authenticated user
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    try:
        payload = jwt.decode(
            credentials.credentials,
            SECRET_KEY,
            algorithms=[ALGORITHM],
            options={"require": ["sub", "exp"]}
        )

        user_id = str(payload["sub"])

        from uuid import UUID
        UUID(user_id)

    except (jwt.InvalidTokenError, ValueError, KeyError):
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    with engine.connect() as connection:
        user = connection.execute(
            text("""
                SELECT id, name, email, city, address,
                       lat, lng, diet, allergens, budget
                FROM users
                WHERE id = :id
            """),
            {"id": user_id}
        ).mappings().first()

    if not user:
        raise HTTPException(
            status_code=401,
            detail="User not found"
        )

    return dict(user)


# Registration endpoint
@router.post("/auth/register", status_code=201)
def register(data: RegisterRequest, request: Request):

    enforce_rate_limit(
        request,
        "register",
        limit=5,
        window=600
    )

    if "@" not in data.email:
        raise HTTPException(422, "Invalid email address")

    try:
        user_id = create_user(
            data.name,
            data.email,
            data.password,
            data
        )

    except IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="Unable to register with this email"
        )

    return {
        "message": "Registration successful",
        "token": create_token(user_id)
    }


# Login endpoint
@router.post("/auth/login")
def login(data: LoginRequest, request: Request):

    enforce_rate_limit(
        request,
        "login",
        limit=10,
        window=60
    )

    with engine.connect() as connection:
        user = connection.execute(
            text("""
                SELECT id, password_hash
                FROM users
                WHERE email = :email
                AND is_eval_user = FALSE
            """),
            {"email": data.email.strip().lower()}
        ).mappings().first()

    if not user or not password_hasher.verify(
        data.password, user["password_hash"]
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    return {
        "message": "Login successful",
        "token": create_token(user["id"])
    }


# View current user profile
@router.get("/auth/me")
def get_profile(user=Depends(get_current_user)):
    return user


# Update user profile
@router.put("/auth/profile")
def update_profile(
    profile: Profile,
    user=Depends(get_current_user)
):
    values = profile.model_dump()
    values["id"] = str(user["id"])
    values["allergens"] = normalize_allergens(
        profile.allergens
    )

    with engine.begin() as connection:
        connection.execute(
            text("""
                UPDATE users
                SET city = :city,
                    address = :address,
                    lat = :lat,
                    lng = :lng,
                    diet = :diet,
                    allergens = :allergens,
                    budget = :budget
                WHERE id = :id
            """),
            values
        )

    return {"message": "Profile updated successfully"}


# Mandatory competition evaluation endpoint
@router.post("/eval/token")
def evaluation_token(profile: Profile, request: Request):

    enforce_rate_limit(
        request,
        "evaluation",
        limit=10,
        window=600
    )

    user_id = create_user(
        name="Evaluation User",
        email=f"eval_{uuid4().hex}@example.invalid",
        password=secrets.token_urlsafe(32),
        profile=profile,
        is_eval=True
    )

    return {"token": create_token(user_id)}
