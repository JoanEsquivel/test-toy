from datetime import UTC, datetime, timedelta
from typing import Annotated

import jwt
from fastapi import APIRouter, Header, HTTPException, Response

from app.config import settings
from app.schemas.auth import LoginRequest, LoginResponse, UserResponse, VerifyResponse
from app.store.memory import store

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


def _extract_token(authorization: str | None) -> str:
    """Extract Bearer token from Authorization header or raise 401."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid token")
    return authorization.removeprefix("Bearer ")


@router.post("/login")
def login(body: LoginRequest) -> LoginResponse:
    user = store.get_user(body.username)
    if not user or user.password != body.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    payload = {
        "sub": user.id,
        "username": user.username,
        "exp": datetime.now(tz=UTC) + timedelta(minutes=settings.token_expiry_min),
    }
    token = jwt.encode(payload, settings.jwt_secret, algorithm="HS256")
    store.add_token(token)

    user_resp = UserResponse(
        id=user.id,
        username=user.username,
        display_name=user.display_name,
    )
    return LoginResponse(token=token, user=user_resp)


@router.get("/verify")
def verify(
    authorization: Annotated[str | None, Header()] = None,
) -> VerifyResponse:
    token = _extract_token(authorization)

    try:
        payload = jwt.decode(token, settings.jwt_secret, algorithms=["HS256"])
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")  # noqa: B904

    if not store.is_token_active(token):
        raise HTTPException(status_code=401, detail="Token revoked")

    user = store.get_user(payload["username"])
    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    user_resp = UserResponse(
        id=user.id,
        username=user.username,
        display_name=user.display_name,
    )
    return VerifyResponse(valid=True, user=user_resp)


@router.post("/logout", status_code=204)
def logout(
    authorization: Annotated[str | None, Header()] = None,
) -> Response:
    token = _extract_token(authorization)
    store.remove_token(token)
    return Response(status_code=204)
