import { COUPON_PERCENT, DEMO_COUPON, DELIVERY_FEES, getDistricts } from './checkout-data';

export type PaymentMethod = 'cod' | 'online';

export interface CheckoutQuote {
  readonly subtotal: number;
  readonly discount: number;
  readonly delivery: number | null;
  readonly total: number;
}

export interface QuoteLine {
  readonly product: { readonly price: number };
  readonly quantity: number;
}

export const normalizeCoupon = (value: string): string => value.trim().toUpperCase();

// Supports 01XXXXXXXXX, +8801XXXXXXXXX, 8801XXXXXXXXX, spaces and hyphens.
export function normalizeMobile(value: string): string | null {
  const cleaned = value.trim().replace(/[\s-]/g, '');
  const local = cleaned.replace(/^\+?880(?=1)/, '0');
  return /^01[3-9]\d{8}$/.test(local) ? local : null;
}

export function calculateLineTotal(price: number, quantity: number): number {
  return Math.round(price * 100) * quantity / 100;
}

export function calculateCheckoutQuote(
  items: readonly QuoteLine[],
  division: string,
  district: string,
  coupon: string
): CheckoutQuote {
  // Sum integer poisha, not binary floating point currency amounts.
  const subtotalPaise = items.reduce((total, item) =>
    total + Math.round(item.product.price * 100) * item.quantity, 0);
  const discountPaise = normalizeCoupon(coupon) === DEMO_COUPON
    ? Math.round(subtotalPaise * COUPON_PERCENT / 100)
    : 0;
  const delivery = items.length && getDistricts(division).includes(district)
    ? (division === 'Dhaka' && district === 'Dhaka'
      ? DELIVERY_FEES.dhakaDistrict : DELIVERY_FEES.outsideDhaka)
    : null;

  return {
    subtotal: subtotalPaise / 100,
    discount: discountPaise / 100,
    delivery,
    total: (subtotalPaise - discountPaise + (delivery ?? 0) * 100) / 100
  };
}
