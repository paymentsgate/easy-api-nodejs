import {
  BankPaymentSystems,
  BankTypes,
  Currencies,
  DealDirections,
  DealLanguages,
  DealPayOutBaseCalculationTypes,
  DealPayOutFeesStrategies,
  DealStatuses,
  DealSubtypes,
  HttpMethods,
  RecipientTypes,
  TtlUnits,
  WidgetVersions,
} from './enums.js';

export {
  BankPaymentSystems,
  BankTypes,
  Currencies,
  DealDirections,
  DealLanguages,
  DealPayOutBaseCalculationTypes,
  DealPayOutFeesStrategies,
  DealStatuses,
  DealSubtypes,
  HttpMethods,
  RecipientTypes,
  TtlUnits,
  WidgetVersions,
};

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonObject
  | JsonValue[];

export interface JsonObject {
  [key: string]: JsonValue;
}

export interface ClientConfig {
  endpoint: string;
  apiKey?: string;
  credentialsPath?: string;
  privateKey?: string;
  timeoutMs?: number;
}

export interface Currency {
  _id: string;
  type: string;
  code: string;
  symbol: string;
  label: string;
  decimal: number;
  logo?: string;
  tokenType?: string;
  blockchainSymbol?: string;
  blockchainMetaAlias?: string;
  isNative?: boolean;
  tokenAddress?: string;
  addressExplorerUrl?: string;
  transactionExplorerUrl?: string;
  countryName?: string;
  countryCode?: string;
}

export interface WalletAsset {
  currency: Currency;
  total: number;
  pending: number;
  available: number;
  pendingIn?: number;
}

export interface WalletResponse {
  assets: WalletAsset[];
}

export interface BankLogo {
  short: string;
  full: string;
  alt1?: string;
  alt2?: string;
}

export interface Bank {
  _id?: string;
  name: string;
  title?: string;
  title_en?: string;
  alias?: string;
  logo: BankLogo;
  currency: string;
  currencyId: string;
  type: BankTypes | `${BankTypes}`;
  supportedPaymentSystems: Array<BankPaymentSystems | `${BankPaymentSystems}`>;
  country: string;
  automationAvailable?: boolean;
  enabled: boolean;
  isTopBank: boolean;
  tagColor?: string;
  fpsId?: string;
  tid?: string;
  url?: string;
  textColor?: string;
  isAnyBank?: boolean;
}

export interface BanksResponse {
  rows: Bank[];
}

export interface FxCalculationRequest {
  currency_from: string;
  currency_to: string;
  amount: number;
  subtype?: DealSubtypes | `${DealSubtypes}`;
  currency_original?: string;
  src_amount?: number;
}

export interface FxQuote {
  currencyFrom: string;
  currencyTo: string;
  pair: string;
  rate: number;
}

export interface FxCalculationResponse {
  id: string;
  finalAmount: number;
  direction: DealDirections | `${DealDirections}`;
  fullRate: number;
  fullRateReverse: number;
  fees: number;
  fees_percent: number;
  quotes: FxQuote[];
  expiredAt?: string;
}

export interface DealStatus {
  name: DealStatuses | `${DealStatuses}`;
  createdAt?: string;
  updatedAt?: string;
  reason?: string;
}

export interface DealAmounts {
  crypto: number;
  fiat: number;
  fiat_net: number;
}

export interface DealMetadata {
  invoiceId?: string;
  clientId?: string;
  fiatAmount?: number;
}

export interface Deal {
  _id: string;
  merchantId?: string;
  orderId?: string;
  projectId?: string;
  currencyFrom?: Currency;
  currencyTo?: Currency;
  exchangePair?: string;
  direction?: DealDirections | `${DealDirections}`;
  amount?: number;
  status: DealStatus | DealStatuses | `${DealStatuses}`;
  receiptUrls?: string[];
  amounts?: DealAmounts;
  metadata?: DealMetadata;
  reason?: string;
  subtype?: DealSubtypes | `${DealSubtypes}`;
}

export interface DealPayInRequest {
  amount: number;
  currency: string;
  country?: string;
  invoiceId?: string;
  clientId?: string;
  bankId?: string;
  type?: DealSubtypes | `${DealSubtypes}`;
  lang?: DealLanguages | `${DealLanguages}`;
  successUrl?: string;
  failUrl?: string;
  backUrl?: string;
  hostToHost?: boolean;
  version?: WidgetVersions | `${WidgetVersions}`;
  description?: string;
}

export interface CreatePayInResponse {
  id?: string;
  _id?: string;
  status: DealStatus | DealStatuses | `${DealStatuses}`;
  url?: string;
  deeplink?: string;
  type?: DealSubtypes | `${DealSubtypes}`;
  subtype?: DealSubtypes | `${DealSubtypes}`;
  m10?: string;
  cardholder?: string;
  account?: string;
  bankId?: string;
  accountSubType?: string;
  deepLinkInfo?: unknown;
  credentials?: unknown;
}

export interface DealPayOutRecipient {
  account_owner: string;
  type: RecipientTypes | `${RecipientTypes}` | string;
  account_number?: string;
  account_iban?: string;
  account_phone?: string;
  account_bank_id?: string;
  account_email?: string;
  account_ewallet_name?: string;
  account_bic?: string;
  account_internal_client_number?: string;
}

export interface DealPayOutRequest {
  recipient: DealPayOutRecipient;
  currency?: string;
  amount?: number;
  currencyTo?: string;
  ttl?: number;
  ttl_unit?: TtlUnits | `${TtlUnits}`;
  invoiceId?: string;
  src_amount?: number;
  clientId?: string;
  finalAmount?: number;
  quoteId?: string;
  baseCurrency?: DealPayOutBaseCalculationTypes | `${DealPayOutBaseCalculationTypes}`;
  feesStrategy?: DealPayOutFeesStrategies | `${DealPayOutFeesStrategies}`;
  refundAvailable?: boolean;
  type?: DealSubtypes | `${DealSubtypes}`;
}

export interface CreatePayOutResponse {
  id: string;
  status: DealStatuses | `${DealStatuses}`;
}

export function createFxCalculationRequest(input: {
  currencyFrom: string;
  currencyTo: string;
  amount: number;
  subtype?: DealSubtypes | `${DealSubtypes}`;
  currencyOriginal?: string;
  srcAmount?: number;
}): FxCalculationRequest {
  return {
    currency_from: input.currencyFrom,
    currency_to: input.currencyTo,
    amount: input.amount,
    ...(input.subtype != null ? { subtype: input.subtype } : {}),
    ...(input.currencyOriginal != null ? { currency_original: input.currencyOriginal } : {}),
    ...(input.srcAmount != null ? { src_amount: input.srcAmount } : {}),
  };
}

export function createDealPayInRequest(input: {
  amount: number;
  currency: string;
  country?: string;
  invoiceId?: string;
  clientId?: string;
  bankId?: string;
  type?: DealSubtypes | `${DealSubtypes}`;
  lang?: DealLanguages | `${DealLanguages}`;
  successUrl?: string;
  failUrl?: string;
  backUrl?: string;
  hostToHost?: boolean;
  version?: WidgetVersions | `${WidgetVersions}`;
  description?: string;
}): DealPayInRequest {
  return {
    amount: input.amount,
    currency: input.currency,
    ...(input.country != null ? { country: input.country } : {}),
    ...(input.invoiceId != null ? { invoiceId: input.invoiceId } : {}),
    ...(input.clientId != null ? { clientId: input.clientId } : {}),
    ...(input.bankId != null ? { bankId: input.bankId } : {}),
    ...(input.type != null ? { type: input.type } : {}),
    ...(input.lang != null ? { lang: input.lang } : {}),
    ...(input.successUrl != null ? { successUrl: input.successUrl } : {}),
    ...(input.failUrl != null ? { failUrl: input.failUrl } : {}),
    ...(input.backUrl != null ? { backUrl: input.backUrl } : {}),
    ...(input.hostToHost != null ? { hostToHost: input.hostToHost } : {}),
    ...(input.version != null ? { version: input.version } : {}),
    ...(input.description != null ? { description: input.description } : {}),
  };
}

export function createDealPayOutRecipient(input: {
  accountOwner: string;
  type: RecipientTypes | `${RecipientTypes}` | string;
  accountNumber?: string;
  accountIban?: string;
  accountPhone?: string;
  accountBankId?: string;
  accountEmail?: string;
  accountEwalletName?: string;
  accountBic?: string;
  accountInternalClientNumber?: string;
}): DealPayOutRecipient {
  return {
    account_owner: input.accountOwner,
    type: input.type,
    ...(input.accountNumber != null ? { account_number: input.accountNumber } : {}),
    ...(input.accountIban != null ? { account_iban: input.accountIban } : {}),
    ...(input.accountPhone != null ? { account_phone: input.accountPhone } : {}),
    ...(input.accountBankId != null ? { account_bank_id: input.accountBankId } : {}),
    ...(input.accountEmail != null ? { account_email: input.accountEmail } : {}),
    ...(input.accountEwalletName != null ? { account_ewallet_name: input.accountEwalletName } : {}),
    ...(input.accountBic != null ? { account_bic: input.accountBic } : {}),
    ...(input.accountInternalClientNumber != null
      ? { account_internal_client_number: input.accountInternalClientNumber }
      : {}),
  };
}

export function createDealPayOutRequest(input: {
  recipient: DealPayOutRecipient;
  currency?: string;
  amount?: number;
  currencyTo?: string;
  ttl?: number;
  ttlUnit?: TtlUnits | `${TtlUnits}`;
  invoiceId?: string;
  srcAmount?: number;
  clientId?: string;
  finalAmount?: number;
  quoteId?: string;
  baseCurrency?: DealPayOutBaseCalculationTypes | `${DealPayOutBaseCalculationTypes}`;
  feesStrategy?: DealPayOutFeesStrategies | `${DealPayOutFeesStrategies}`;
  refundAvailable?: boolean;
  type?: DealSubtypes | `${DealSubtypes}`;
}): DealPayOutRequest {
  return {
    recipient: input.recipient,
    ...(input.currency != null ? { currency: input.currency } : {}),
    ...(input.amount != null ? { amount: input.amount } : {}),
    ...(input.currencyTo != null ? { currencyTo: input.currencyTo } : {}),
    ...(input.ttl != null ? { ttl: input.ttl } : {}),
    ...(input.ttlUnit != null ? { ttl_unit: input.ttlUnit } : {}),
    ...(input.invoiceId != null ? { invoiceId: input.invoiceId } : {}),
    ...(input.srcAmount != null ? { src_amount: input.srcAmount } : {}),
    ...(input.clientId != null ? { clientId: input.clientId } : {}),
    ...(input.finalAmount != null ? { finalAmount: input.finalAmount } : {}),
    ...(input.quoteId != null ? { quoteId: input.quoteId } : {}),
    ...(input.baseCurrency != null ? { baseCurrency: input.baseCurrency } : {}),
    ...(input.feesStrategy != null ? { feesStrategy: input.feesStrategy } : {}),
    ...(input.refundAvailable != null ? { refundAvailable: input.refundAvailable } : {}),
    ...(input.type != null ? { type: input.type } : {}),
  };
}
