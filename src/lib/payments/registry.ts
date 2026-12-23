import { payAtHotelAdapter } from "./pay-at-hotel";
import type { PaymentGatewayAdapter, PaymentProviderKey } from "./types";

const ADAPTER_REGISTRY: Partial<Record<PaymentProviderKey, PaymentGatewayAdapter>> = {
  pay_at_hotel: payAtHotelAdapter,
  // Phase 2: Register Iranian gateway adapters here (e.g., zarinpal: zarinpalAdapter)
};

export function getActivePaymentAdapter(): PaymentGatewayAdapter {
  const configured = (process.env.PAYMENT_PROVIDER || "pay_at_hotel") as PaymentProviderKey;
  const candidate = ADAPTER_REGISTRY[configured];
  if (candidate && candidate.isConfigured()) {
    return candidate;
  }
  return payAtHotelAdapter;
}

export function getPaymentReadinessSummary() {
  const active = getActivePaymentAdapter();
  return {
    activeProvider: active.key,
    displayName: active.displayName,
    isOnlineGatewayConnected: active.isOnlineGateway,
    supportedFutureProviders: ["zarinpal", "saman", "behpardakht", "idpay", "sadad"],
  };
}
