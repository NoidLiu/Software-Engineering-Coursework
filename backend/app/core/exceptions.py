class DomainError(Exception):
    """Base class for domain-level errors."""

    status_code = 400
    error_code = "domain_error"

    def __init__(self, message: str, *, error_code: str | None = None, status_code: int | None = None):
        super().__init__(message)
        if error_code:
            self.error_code = error_code
        if status_code:
            self.status_code = status_code


class AuthenticationError(DomainError):
    status_code = 401
    error_code = "authentication_error"


class AuthorizationError(DomainError):
    status_code = 403
    error_code = "authorization_error"


class ResourceNotFoundError(DomainError):
    status_code = 404
    error_code = "resource_not_found"


class ConflictError(DomainError):
    status_code = 409
    error_code = "conflict_error"

