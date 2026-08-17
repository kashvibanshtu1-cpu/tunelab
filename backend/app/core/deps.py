"""
FastAPI dependencies for request-scoped concerns.

Auth model
----------
Auth.js on the Next.js side owns the user session (cookie + JWT).
When the frontend calls the backend it does so via a Next.js API-route
proxy that reads the verified Auth.js session and forwards the user ID
as the `X-User-Id` header.  The backend trusts this header **only for
requests coming from the same private network / localhost** — in
production the backend must NOT be publicly reachable, only the
Next.js server should call it.
"""
import uuid

from fastapi import Header, HTTPException, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.user import User


def get_current_user(
    x_user_id: str = Header(..., alias="X-User-Id"),
    db: Session = Depends(get_db),
) -> User:
    """Resolve the authenticated user from the trusted X-User-Id header."""
    try:
        user_id = uuid.UUID(x_user_id)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid user ID.")

    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found.")
    return user
