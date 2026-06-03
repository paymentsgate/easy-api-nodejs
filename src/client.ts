import { readFileSync } from 'fs';
import { ApiEndpoints, UserAgent } from './constants.js';
import {
  AccessDeniedError,
  ApiError,
  AuthenticationRequiredError,
  CredentialsFileError,
  CredentialsNotAvailableError,
  DuplicateDealError,
  ExchangeDirectionNotAvailableError,
  ForbiddenError,
  InvalidApiKeyError,
  InvalidCurrencyFromError,
  InvalidCurrencyToError,
  InvalidEndpointError,
  MissingApiKeyError,
  RateLimitError,
  RequestError,
  TransportError,
  UnauthorizedError,
} from './errors.js';
import {
  BanksResponse,
  ClientConfig,
  CreatePayInResponse,
  CreatePayOutResponse,
  Deal,
  DealPayInRequest,
  DealPayOutRequest,
  DealSubtypes,
  FxCalculationRequest,
  FxCalculationResponse,
  JsonObject,
  WalletResponse,
} from './types.js';
import { makeSignatureHeaders } from './utils.js';

export class EasyApiClient {
  private readonly endpoint: string;
  private readonly apiKey: string;
  private readonly privateKey?: string;
  private readonly timeoutMs: number;

  constructor(config: ClientConfig) {
    if (!/^https?:\/\//.test(config.endpoint)) {
      throw new InvalidEndpointError(0, 'endpoint should be a valid URL', {
        endpoint: config.endpoint,
      });
    }

    const credentials = this.loadCredentials(config.credentialsPath);

    this.endpoint = config.endpoint.replace(/\/+$/, '');
    this.apiKey = config.apiKey ?? credentials.api_key ?? '';
    this.privateKey = config.privateKey ?? credentials.private_key;
    this.timeoutMs = config.timeoutMs ?? 20_000;

    if (!this.apiKey) {
      throw new MissingApiKeyError(
        0,
        'apiKey is required or should be provided via credentialsPath',
      );
    }
  }

  public getWallet(): Promise<WalletResponse> {
    return this.request<WalletResponse>('GET', ApiEndpoints.wallet);
  }

  public getBanks(params?: {
    search?: string;
    tag?: DealSubtypes | `${DealSubtypes}`;
  }): Promise<BanksResponse> {
    return this.request<BanksResponse>('GET', ApiEndpoints.banks, {
      query: params as Record<string, string | undefined>,
    });
  }

  public getDeal(dealId: string): Promise<Deal> {
    return this.request<Deal>(
      'GET',
      ApiEndpoints.deals.detail.replace(':id', encodeURIComponent(dealId)),
    );
  }

  public createPayIn(
    payload: DealPayInRequest | JsonObject,
  ): Promise<CreatePayInResponse> {
    return this.request<CreatePayInResponse>('POST', ApiEndpoints.deals.payin, {
      body: payload as Record<string, unknown>,
    });
  }

  public createPayOut(
    payload: DealPayOutRequest | JsonObject,
  ): Promise<CreatePayOutResponse> {
    if (!this.privateKey) {
      throw new CredentialsFileError(
        0,
        'privateKey is required for payout requests',
      );
    }

    return this.request<CreatePayOutResponse>(
      'POST',
      ApiEndpoints.deals.payout,
      {
        body: payload as Record<string, unknown>,
        headers: makeSignatureHeaders(payload as JsonObject, this.privateKey),
      },
    );
  }

  public calculateFxGet(
    params: FxCalculationRequest | Record<string, string | number | undefined>,
  ) {
    return this.request<FxCalculationResponse>('GET', ApiEndpoints.fx.quote, {
      query: params as Record<string, string | number | undefined>,
    });
  }

  public calculateFxPost(payload: FxCalculationRequest | JsonObject) {
    return this.request<FxCalculationResponse>('POST', ApiEndpoints.fx.quote, {
      body: payload as Record<string, unknown>,
    });
  }

  private async request<T>(
    method: 'GET' | 'POST',
    path: string,
    options?: {
      query?: Record<string, string | number | undefined>;
      body?: Record<string, unknown>;
      headers?: Record<string, string>;
    },
  ): Promise<T> {
    const url = new URL(`${this.endpoint}${path}`);
    if (options?.query) {
      Object.entries(options.query).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.set(key, String(value));
        }
      });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(url, {
        method,
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
          'User-Agent': UserAgent,
          ...(options?.body ? { 'Content-Type': 'application/json' } : {}),
          ...(options?.headers ?? {}),
        },
        body: options?.body ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
      });

      const raw = await response.text();
      const data = raw ? JSON.parse(raw) : {};

      if (!response.ok) {
        throw this.mapRequestError(
          response.status,
          data.message ?? response.statusText,
          data,
        );
      }

      return data as T;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      throw new TransportError(
        0,
        error instanceof Error ? error.message : 'Unknown request error',
      );
    } finally {
      clearTimeout(timeout);
    }
  }

  private loadCredentials(credentialsPath?: string): Record<string, string> {
    if (!credentialsPath) {
      return {};
    }

    try {
      const raw = readFileSync(credentialsPath, 'utf-8');
      const data = JSON.parse(raw) as unknown;

      if (data === null || typeof data !== 'object' || Array.isArray(data)) {
        throw new CredentialsFileError(
          0,
          'credentials file should contain a JSON object',
          { credentialsPath },
        );
      }

      return data as Record<string, string>;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      throw new CredentialsFileError(
        0,
        `Unable to read credentials file: ${credentialsPath}`,
        { credentialsPath },
      );
    }
  }

  private mapRequestError(
    statusCode: number,
    message: string,
    details?: any,
  ): RequestError {
    const errorCode =
      typeof details?.error === 'string' ? details.error : undefined;

    switch (errorCode) {
      case 'ERROR_API_KEY_INVALID':
        return new InvalidApiKeyError(statusCode, message, details, errorCode);
      case 'ERROR_AUTHENTICATION_REQUIRED':
        return new AuthenticationRequiredError(
          statusCode,
          message,
          details,
          errorCode,
        );
      case 'ERROR_ACCESS_DENIED':
        return new AccessDeniedError(statusCode, message, details, errorCode);
      case 'DEAL_ALREADY_EXISTS':
        return new DuplicateDealError(statusCode, message, details, errorCode);
      case 'ERROR_CREDENTIALS_NOT_AVAILABLE':
        return new CredentialsNotAvailableError(
          statusCode,
          message,
          details,
          errorCode,
        );
      case 'ERROR_CURRENCY_FROM_INVALID':
        return new InvalidCurrencyFromError(
          statusCode,
          message,
          details,
          errorCode,
        );
      case 'ERROR_CURRENCY_TO_INVALID':
        return new InvalidCurrencyToError(
          statusCode,
          message,
          details,
          errorCode,
        );
      case 'ERROR_EXCHANGE_DIRECTION_STOPPED':
        return new ExchangeDirectionNotAvailableError(
          statusCode,
          message,
          details,
          errorCode,
        );
      default:
        if (statusCode === 401) {
          return new UnauthorizedError(statusCode, message, details, errorCode);
        }
        if (statusCode === 403) {
          return new ForbiddenError(statusCode, message, details, errorCode);
        }
        if (statusCode === 409) {
          return new DuplicateDealError(
            statusCode,
            message,
            details,
            errorCode,
          );
        }
        if (statusCode === 410) {
          return new CredentialsNotAvailableError(
            statusCode,
            message,
            details,
            errorCode,
          );
        }
        if (statusCode === 429) {
          return new RateLimitError(statusCode, message, details, errorCode);
        }
        return new RequestError(statusCode, message, details, errorCode);
    }
  }
}
