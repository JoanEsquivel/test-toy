from typing import Annotated

from fastapi import Header, HTTPException


def get_current_user(
    authorization: Annotated[str | None, Header()] = None,
) -> dict:
    """Validate the Authorization header and return the current user.

    Placeholder implementation — full JWT validation added in auth story.
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid token")
    return {"placeholder": True}


CurrentUserDep = Annotated[dict, None]
