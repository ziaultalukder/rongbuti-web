import { Injectable, signal } from '@angular/core';
import type { CartItem } from '../../core/models/cart.model';
import type { OrderRequest } from '../../core/models/order-request.model';
import {
  SAMPLE_PROFILE, SAMPLE_ADDRESSES, SAMPLE_ORDERS
} from './account-data';
import type { DemoProfile, DemoAddress, AddressDraft, DemoOrder } from './account-data';

@Injectable({ providedIn: 'root' })
export class DemoAccountService {
  // In-memory demo state only. No localStorage, real authentication or API calls.
  private readonly profileState = signal<DemoProfile>({ ...SAMPLE_PROFILE });
  private readonly addressesState = signal<readonly DemoAddress[]>(
    SAMPLE_ADDRESSES.map(address => ({ ...address }))
  );
  private readonly ordersState = signal<readonly DemoOrder[]>([...SAMPLE_ORDERS]);

  readonly profile = this.profileState.asReadonly();
  readonly addresses = this.addressesState.asReadonly();
  readonly orders = this.ordersState.asReadonly();
  private nextAddressId = 2;

  updateProfile(profile: DemoProfile): void {
    this.profileState.set({ ...profile });
  }

  saveAddress(draft: AddressDraft, id: number | null): boolean {
    const existing = this.addresses();
    if (id !== null) {
      if (!existing.some(address => address.id === id)) return false;
      this.addressesState.update(addresses => addresses.map(address =>
        address.id === id ? { ...address, ...draft } : address
      ));
      return true;
    }
    const address: DemoAddress = {
      ...draft,
      id: this.nextAddressId++,
      isDefault: existing.length === 0
    };
    this.addressesState.update(addresses => [...addresses, address]);
    return true;
  }

  setDefaultAddress(id: number): void {
    if (!this.addresses().some(address => address.id === id)) return;
    this.addressesState.update(addresses => addresses.map(address => ({
      ...address, isDefault: address.id === id
    })));
  }

  removeAddress(id: number): void {
    const remaining = this.addresses().filter(address => address.id !== id);
    if (remaining.length && !remaining.some(address => address.isDefault)) {
      this.addressesState.set(remaining.map((address, index) => ({ ...address, isDefault: index === 0 })));
    } else {
      this.addressesState.set(remaining);
    }
  }

  findOrder(invoice: string): DemoOrder | null {
    const value = invoice.trim().toUpperCase();
    return this.orders().find(order => order.invoice.toUpperCase() === value) ?? null;
  }

  // The checkout already builds the user's exact OrderRequest contract.
  // Copy only displayable order info, not guest PII, notes or credentials.
  recordCheckout(request: OrderRequest, cart: readonly CartItem[], paymentMethod: 'cod' | 'online'): void {
    if (this.findOrder(request.invoice)) return;
    const items = request.orderDetails.map((line, index) => {
      const item = cart[index];
      return {
        productId: line.productId,
        productVariantsId: line.productVariantsId,
        name: item?.product.name ?? 'Product #' + line.productId,
        image: item?.product.image ?? '',
        size: line.size,
        color: line.color,
        sku: item?.variant.sku ?? item?.product.sku ?? '',
        quantity: line.quantity,
        price: line.price,
        totalPrice: line.totalPrice
      };
    });
    const order: DemoOrder = {
      invoice: request.invoice,
      orderDate: request.orderDate,
      status: 'placed',
      paymentMethod,
      subtotal: items.reduce((sum, item) => sum + Math.round(item.totalPrice * 100), 0) / 100,
      discount: request.finalDiscountAmount,
      vat: request.vatAmount,
      delivery: request.deliveryCharge,
      total: request.totalAmount,
      items
    };
    this.ordersState.update(orders => [order, ...orders]);
  }

  resetDemoProfile(): void {
    this.profileState.set({ ...SAMPLE_PROFILE });
    this.addressesState.set(SAMPLE_ADDRESSES.map(address => ({ ...address })));
    this.nextAddressId = 2;
    // Demo order previews remain accessible in this tab. No real session exists.
  }
}
