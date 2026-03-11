from typing import Annotated

import jwt
from fastapi import Depends, Header, HTTPException

from app.config import settings
from app.models.user import User
from app.store.memory import store


def get_current_user(
    authorization: Annotated[str | None, Header()] = None,
) -> User:
    """Validate the Authorization header and return the current user."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid token")

    token = authorization.removeprefix("Bearer ")

    try:
        payload = jwt.decode(token, settings.jwt_secret, algorithms=["HS256"])
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")  # noqa: B904

    if not store.is_token_active(token):
        raise HTTPException(status_code=401, detail="Token revoked")

    user = store.get_user(payload["username"])
    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    return user


CurrentUserDep = Annotated[User, Depends(get_current_user)]
