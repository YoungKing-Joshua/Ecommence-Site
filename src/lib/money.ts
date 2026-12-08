// All money is stored as integer pesewas (GHS * 100).
export const FREE_DELIVERY_THRESHOLD = 500_00;
export const DELIVERY_FEE = 25_00;

export const formatGHS = (pesewas: number) => {
  const v = pesewas / 100;
  return "GHS " + v.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 });
};

export const deliveryFor = (subtotalAfterDiscount: number) =>
  subtotalAfterDiscount === 0 || subtotalAfterDiscount >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;

// Promo codes. Percentage off the subtotal.
export const PROMO_CODES: Record<string, number> = { SWIFT10: 10 };

export const discountFor = (subtotal: number, code?: string | null) => {
  const pct = code ? PROMO_CODES[code.trim().toUpperCase()] : undefined;
  return pct ? Math.round((subtotal * pct) / 100) : 0;
};

export const PAYMENT_METHODS = [
  { id: "momo", name: "Mobile money", text: "MTN, Telecel or AirtelTigo" },
  { id: "card", name: "Debit or credit card", text: "Visa and Mastercard" },
  { id: "cod", name: "Pay on delivery", text: "Cash or mobile money to the rider" },
] as const;
export type PaymentMethodId = (typeof PAYMENT_METHODS)[number]["id"];
