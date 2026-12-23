export type PaymentProviderKey =
  | "pay_at_hotel"
  | "zarinpal"
  | "idpay"
  | "saman"
  | "behpardakht"
  | "mellat"
  | "sadad"
  | "nextpay"
  | "custom";

export interface PaymentRequestInput {
  reservationId: string;
  trackingCode: string;
  amountRial: number;
  description: string;
  callbackUrl: string;
  guestPhone: string;
  guestEmail?: string | null;
  idempotencyKey: string;
}

export interface PaymentRequestResult {
  mode: "deferred" | "redirect";
  provider: PaymentProviderKey;
  authorityRef?: string;
  redirectUrl?: string;
  message: string;
}

export interface PaymentVerifyInput {
  authorityRef: string;
  amountRial: number;
  rawParams: Record<string, string | undefined>;
}

export interface PaymentVerifyResult {
  verified: boolean;
  trackingRef?: string;
  cardPanMasked?: string;
  rawPayload: Record<string, unknown>;
  message: string;
}

/**
 * Standard adapter contract so any Iranian PSP / payment gateway (Zarinpal,
 * Saman/SEP, Behpardakht Mellat, IDPay, etc.) can be plugged into Phase 2
 * without rewriting reservation forms, API handlers, or database tables.
 */
export interface PaymentGatewayAdapter {
  readonly key: PaymentProviderKey;
  readonly displayName: string;
  readonly isOnlineGateway: boolean;
  isConfigured(): boolean;
  initiatePayment(input: PaymentRequestInput): Promise<PaymentRequestResult>;
  verifyPayment(input: PaymentVerifyInput): Promise<PaymentVerifyResult>;
}
