import type {
  PaymentGatewayAdapter,
  PaymentRequestInput,
  PaymentRequestResult,
  PaymentVerifyInput,
  PaymentVerifyResult,
} from "./types";

/**
 * Phase 1 default adapter: no external payment gateway is connected.
 * Reservations are stored with payment_status = 'pay_at_hotel' and a matching
 * placeholder record in public.payment_transactions.
 */
export const payAtHotelAdapter: PaymentGatewayAdapter = {
  key: "pay_at_hotel",
  displayName: "پرداخت در هتل (بدون درگاه آنلاین)",
  isOnlineGateway: false,
  isConfigured() {
    return true;
  },
  async initiatePayment(input: PaymentRequestInput): Promise<PaymentRequestResult> {
    return {
      mode: "deferred",
      provider: "pay_at_hotel",
      authorityRef: `LOCAL-${input.trackingCode}`,
      message:
        "درگاه پرداخت آنلاین هنوز متصل نشده است. مبلغ نهایی پس از تأیید پذیرش در هتل تسویه می‌شود.",
    };
  },
  async verifyPayment(_input: PaymentVerifyInput): Promise<PaymentVerifyResult> {
    return {
      verified: false,
      rawPayload: { mode: "pay_at_hotel" },
      message: "پرداخت این رزرو به صورت حضوری در هتل انجام می‌شود.",
    };
  },
};
