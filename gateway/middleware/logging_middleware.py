import time
import logging
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware

logger = logging.getLogger("gateway.access")


class LoggingMiddleware(BaseHTTPMiddleware):
    """Middleware to log all incoming requests with timing information."""

    async def dispatch(self, request: Request, call_next):
        start_time = time.time()

        # Log request
        logger.info(
            f"→ {request.method} {request.url.path} "
            f"[client: {request.client.host if request.client else 'unknown'}]"
        )

        response = await call_next(request)

        # Calculate duration
        duration = time.time() - start_time

        # Log response
        logger.info(
            f"← {request.method} {request.url.path} "
            f"→ {response.status_code} ({duration:.3f}s)"
        )

        # Add timing header
        response.headers["X-Process-Time"] = f"{duration:.4f}"

        return response
