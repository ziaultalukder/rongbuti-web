import type { CartItem } from '../../core/models/cart.model';
import type { OrderRequest, OrderDetailRequest } from '../../core/models/order-request.model';
import type { CheckoutQuote, PaymentMethod } from './checkout-calculations';
import { calculateLineTotal, normalizeCoupon } from './checkout-calculations';

// LOCAL DEMO ONLY: replace these IDs with actual backend values at integration.
// Do not use these placeholders to submit a real order.
export const DEMO_ORDER_IDS = {
  customerId: 0,
  customerAddressId: 0,
  orderTypeId: 0,
  paymentStatusId: 0,
  deliveryStatusId: 0,
  paymentMethod: {
    cod: 1,
    online: 2
  }
} as const;

const isPositiveId = (id: number | undefined): id is number =>
  typeof id === 'number' && Number.isSafeInteger(id) && id > 0;

const cents = (amount: number): number => Math.round(amount * 100);

export function buildDemoOrderRequest(
  items: readonly CartItem[],
  quote: CheckoutQuote,
  paymentMethod: PaymentMethod,
  coupon: string,
  remarks: string,
  now = new Date()
): OrderRequest | null {
  if (!items.length || quote.delivery === null ||
      (paymentMethod !== 'cod' && paymentMethod !== 'online') ||
      !Number.isFinite(now.getTime())) {
    return null;
  }

  if (![quote.subtotal, quote.discount, quote.delivery, quote.total]
      .every(amount => Number.isFinite(amount) && amount >= 0 &&
        Number.isSafeInteger(cents(amount)))) {
    return null;
  }

  const orderDate = now.toISOString();
  const orderDetails: OrderDetailRequest[] = [];

  for (const [index, item] of items.entries()) {
    const product = item.product;
    const variant = item.variant;

    if (!isPositiveId(product.id) || !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1 || item.quantity > product.stock ||
        !Number.isSafeInteger(product.stock) ||
        !Number.isFinite(product.price) || product.price < 0 ||
        !Number.isSafeInteger(cents(product.price) * item.quantity)) {
      return null;
    }

    // Phase 07.5.5 preserves legacy plain products (no nested variants).
    // For genuine variant products, both selected IDs must be present.
    if (product.productDetails !== undefined &&
        (!isPositiveId(variant.productDetailsId) ||
          !isPositiveId(variant.productVariantId))) {
      return null;
    }

    // A supplied variant ID must be valid; 0 is used only for legacy products
    // with no variant ID in this demo, not as a real backend variant.
    if (variant.productVariantId !== undefined &&
        !isPositiveId(variant.productVariantId)) {
      return null;
    }

    const price = cents(product.price) / 100;
    orderDetails.push({
      createdBy: 'DEMO',
      createDate: orderDate,
      updateBy: '',
      updateDate: orderDate,
      index,
      id: 0,
      orderId: 0,
      size: variant.size ?? '',
      color: variant.color ?? '',
      quantity: item.quantity,
      price,
      totalPrice: calculateLineTotal(price, item.quantity),
      productVariantsId: variant.productVariantId ?? 0,
      productId: product.id
    });
  }

  const subtotal = orderDetails.reduce((sum, line) => sum + cents(line.totalPrice), 0);
  const discount = cents(quote.discount);
  const delivery = cents(quote.delivery);
  const total = subtotal - discount + delivery;
  if (!Number.isSafeInteger(subtotal) || !Number.isSafeInteger(total) ||
      subtotal !== cents(quote.subtotal) || discount > subtotal ||
      total !== cents(quote.total) || (discount > 0 && !normalizeCoupon(coupon))) {
    return null;
  }

  return {
    id: 0,
    customerId: DEMO_ORDER_IDS.customerId,
    customerAddressId: DEMO_ORDER_IDS.customerAddressId,
    orderTypeId: DEMO_ORDER_IDS.orderTypeId,
    invoice: 'DEMO-' + now.getTime(),
    paymentStatusId: DEMO_ORDER_IDS.paymentStatusId,
    paymentMethodId: DEMO_ORDER_IDS.paymentMethod[paymentMethod],
    deliveryStatusId: DEMO_ORDER_IDS.deliveryStatusId,
    orderDate,
    // Demo assumption: totalAmount is the final payable amount, not subtotal.
    // Confirm this interpretation with the backend before integration.
    totalAmount: total / 100,
    discountTaka: 0,
    discountPercentage: 0,
    vatAmount: 0,
    couponCode: normalizeCoupon(coupon),
    couponAmount: discount / 100,
    voucherCode: '',
    voucherAmount: 0,
    finalDiscountAmount: discount / 100,
    deliveryCharge: delivery / 100,
    remarks: remarks.trim(),
    referenceBy: '',
    orderDetails
  };
}
