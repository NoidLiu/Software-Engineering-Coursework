from fastapi import FastAPI
from fastapi.responses import ORJSONResponse
from starlette.middleware.gzip import GZipMiddleware
from starlette.middleware.trustedhost import TrustedHostMiddleware

from app.core.logging_config import RequestContextMiddleware


def register_middlewares(app: FastAPI) -> None:
    app.middleware("http")(request_logger)
    app.add_middleware(RequestContextMiddleware)
    app.add_middleware(GZipMiddleware, minimum_size=512)
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=["*"])
    app.default_response_class = ORJSONResponse


async def request_logger(request, call_next):
    from structlog import get_logger

    logger = get_logger().bind(method=request.method, path=str(request.url))
    logger.info("request.start")
    try:
        response = await call_next(request)
    except Exception:
        logger.exception("request.error")
        raise
    logger.bind(status_code=response.status_code).info("request.complete")
    return response

