export type OrderStatus = 'placed' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type AccountView = 'overview' | 'orders' | 'order-detail' | 'profile' | 'addresses' | 'password';

export interface DemoProfile {
  readonly fullName: string;
  readonly mobile: string;
  readonly email: string;
}

export interface AddressDraft {
  readonly label: string;
  readonly fullName: string;
  readonly mobile: string;
  readonly division: string;
  readonly district: string;
  readonly area: string;
  readonly address: string;
  readonly postcode: string;
}

export interface DemoAddress extends AddressDraft {
  readonly id: number;
  readonly isDefault: boolean;
}

export interface DemoOrderLine {
  readonly productId: number;
  readonly productVariantsId: number;
  readonly name: string;
  readonly image: string;
  readonly color: string;
  readonly size: string;
  readonly sku: string;
  readonly quantity: number;
  readonly price: number;
  readonly totalPrice: number;
}

export interface DemoOrder {
  readonly invoice: string;
  readonly orderDate: string;
  readonly status: OrderStatus;
  readonly paymentMethod: 'cod' | 'online';
  readonly subtotal: number;
  readonly discount: number;
  readonly vat: number;
  readonly delivery: number;
  readonly total: number;
  readonly items: readonly DemoOrderLine[];
}

export const SAMPLE_PROFILE: DemoProfile = {
  fullName: 'Demo Customer',
  mobile: '01712345678',
  email: 'demo@example.com'
};

export const SAMPLE_ADDRESSES: readonly DemoAddress[] = [
  {
    id: 1, label: 'Home', fullName: 'Demo Customer', mobile: '01712345678',
    division: 'Dhaka', district: 'Dhaka', area: 'Savar',
    address: 'Sample House, Demo Road', postcode: '', isDefault: true
  }
];

export const STATUS_LABELS: Readonly<Record<OrderStatus, string>> = {
  placed: 'Order placed',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled'
};

export const ORDER_STATUSES: readonly OrderStatus[] = [
  'placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'
];

export const SAMPLE_ORDERS: readonly DemoOrder[] = [
  {
    invoice: 'DEMO-1003', orderDate: '2026-12-29T10:00:00+06:00',
    status: 'shipped', paymentMethod: 'cod', subtotal: 1800, discount: 180, vat: 0, delivery: 60, total: 1680,
    items: [{ productId: 9001, productVariantsId: 9101, name: 'Premium Cotton T-Shirt', image: '', color: 'Black', size: 'M', sku: 'DEMO-BLK-M', quantity: 2, price: 900, totalPrice: 1800 }]
  },
  {
    invoice: 'DEMO-1002', orderDate: '2026-12-24T09:00:00+06:00',
    status: 'delivered', paymentMethod: 'cod', subtotal: 1200, discount: 0, vat: 0, delivery: 60, total: 1260,
    items: [{ productId: 9002, productVariantsId: 9102, name: 'Classic Polo', image: '', color: 'White', size: 'S', sku: 'DEMO-WHT-S', quantity: 1, price: 1200, totalPrice: 1200 }]
  },
  {
    invoice: 'DEMO-1001', orderDate: '2026-12-20T11:00:00+06:00',
    status: 'cancelled', paymentMethod: 'online', subtotal: 1050, discount: 0, vat: 0, delivery: 120, total: 1170,
    items: [{ productId: 9003, productVariantsId: 0, name: 'Everyday Shirt', image: '', color: 'Blue', size: 'L', sku: '', quantity: 1, price: 1050, totalPrice: 1050 }]
  }
];

export function resolveAccountView(value: unknown): AccountView {
  switch (value) {
    case 'orders': case 'order-detail': case 'profile': case 'addresses': case 'password': return value;
    default: return 'overview';
  }
}

export function filterOrders(
  orders: readonly DemoOrder[], filter: OrderStatus | 'all', query: string
): readonly DemoOrder[] {
  const search = query.trim().toLowerCase();
  return orders.filter(order =>
    (filter === 'all' || order.status === filter) &&
    (!search || order.invoice.toLowerCase().includes(search) ||
      order.items.some(item => item.name.toLowerCase().includes(search)))
  );
}

export interface TrackingStep {
  readonly status: OrderStatus;
  readonly label: string;
  readonly state: 'complete' | 'current' | 'pending' | 'cancelled';
}

export function trackingSteps(status: OrderStatus): readonly TrackingStep[] {
  if (status === 'cancelled') {
    return [
      { status: 'placed', label: STATUS_LABELS.placed, state: 'complete' },
      { status: 'cancelled', label: STATUS_LABELS.cancelled, state: 'cancelled' }
    ];
  }
  const active = ORDER_STATUSES.slice(0, 5);
  const current = active.indexOf(status);
  return active.map((step, index): TrackingStep => ({
    status: step,
    label: STATUS_LABELS[step],
    state: index < current || status === 'delivered' ? 'complete'
      : index === current ? 'current' : 'pending'
  }));
}
