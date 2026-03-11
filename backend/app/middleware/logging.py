import json
import logging
import time
from collections.abc import Callable

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

logger = logging.getLogger("test_toy")


class StructuredLoggingMiddleware(BaseHTTPMiddleware):
    """Log requests in structured JSON format."""

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        start_time = time.monotonic()
        response = await call_next(request)
        duration_ms = round((time.monotonic() - start_time) * 1000, 2)

        log_entry = {
            "level": "info",
            "message": "Request processed",
            "context": {
                "method": request.method,
                "path": str(request.url.path),
                "status": response.status_code,
                "duration_ms": duration_ms,
            },
        }
        logger.info(json.dumps(log_entry))

        return response
