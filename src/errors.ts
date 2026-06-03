export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly details?: unknown;
  public readonly errorCode?: string;

  constructor(statusCode: number, message: string, details?: unknown, errorCode?: string) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.details = details;
    this.errorCode = errorCode;
  }
}

export class ConfigurationError extends ApiError {}
export class MissingApiKeyError extends ConfigurationError {}
export class CredentialsFileError extends ConfigurationError {}
export class InvalidEndpointError extends ConfigurationError {}
export class TransportError extends ApiError {}
export class RequestError extends ApiError {}
export class UnauthorizedError extends RequestError {}
export class ForbiddenError extends RequestError {}
export class RateLimitError extends RequestError {}
export class InvalidApiKeyError extends RequestError {}
export class AuthenticationRequiredError extends UnauthorizedError {}
export class AccessDeniedError extends UnauthorizedError {}
export class DuplicateDealError extends RequestError {}
export class CredentialsNotAvailableError extends RequestError {}
export class InvalidCurrencyFromError extends RequestError {}
export class InvalidCurrencyToError extends RequestError {}
export class ExchangeDirectionNotAvailableError extends RequestError {}
