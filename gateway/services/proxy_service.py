import httpx
from fastapi import Request, HTTPException
from config import get_settings


settings = get_settings()


async def proxy_request(
    request: Request,
    path: str,
    method: str = None,
    body: dict = None
) -> dict:
    """
    Forward a request to the Spring Boot backend, preserving headers and body.
    """
    backend_url = f"{settings.backend_url}{path}"
    method = method or request.method

    # Forward relevant headers (especially Authorization)
    headers = {}
    if "authorization" in request.headers:
        headers["Authorization"] = request.headers["authorization"]
    headers["Content-Type"] = "application/json"

    # Get request body if not provided
    if body is None and method in ("POST", "PUT", "PATCH"):
        try:
            body = await request.json()
        except Exception:
            body = None

    # Build query params
    params = dict(request.query_params) if request.query_params else None

    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            response = await client.request(
                method=method,
                url=backend_url,
                headers=headers,
                json=body,
                params=params,
            )

            from fastapi.responses import JSONResponse, Response
            
            # If the response has no content (204)
            if response.status_code == 204:
                return Response(status_code=204)

            # Return the exact response with the exact status code
            try:
                return JSONResponse(
                    status_code=response.status_code,
                    content=response.json()
                )
            except Exception:
                return Response(
                    status_code=response.status_code,
                    content=response.content,
                    media_type=response.headers.get("content-type")
                )

        except httpx.ConnectError:
            raise HTTPException(
                status_code=503,
                detail="Backend service unavailable. Please try again later."
            )
        except httpx.TimeoutException:
            raise HTTPException(
                status_code=504,
                detail="Backend service timed out."
            )
