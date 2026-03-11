import time

from fastapi import APIRouter

from app.schemas.health import HealthResponse

router = APIRouter(prefix="/api/v1/health", tags=["health"])

_start_time = time.monotonic()


@router.get("/")
def health_check() -> HealthResponse:
    """Return service health status."""
    uptime = round(time.monotonic() - _start_time, 2)
    return HealthResponse(
        status="ok",
        version="0.1.0",
        uptime=uptime,
    )
