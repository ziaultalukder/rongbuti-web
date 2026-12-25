import {
  Injectable,
  afterNextRender,
  computed,
  inject,
  signal
} from '@angular/core';

import {
  Product,
  ProductVariant
} from '../models/product.model';

import {
  CartItem,
  CartStorage,
  CartSummary
} from '../models/cart.model';

import {
  BrowserStorageService
} from './browser-storage.service';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private readonly storage =
    inject(BrowserStorageService);

  private readonly storageKey =
    'rongbuti.cart.v1';

  private readonly maximumQuantity = 10;

  private readonly itemState =
    signal<readonly CartItem[]>([]);

  private readonly readyState =
    signal(false);

  readonly items =
    this.itemState.asReadonly();

  readonly ready =
    this.readyState.asReadonly();

  readonly persistenceFailed =
    signal(false);

  readonly itemCount = computed(() =>
    this.items().reduce(
      (total, item) => total + item.quantity,
      0
    )
  );

  readonly subtotal = computed(() =>
    this.items().reduce(
      (total, item) =>
        total + item.product.price * item.quantity,
      0
    )
  );

  readonly isEmpty = computed(() =>
    this.items().length === 0
  );

  readonly summary = computed<CartSummary>(() => ({
    itemCount: this.itemCount(),
    subtotal: this.subtotal()
  }));

  constructor() {

    afterNextRender(() => {

      this.restoreCart();

      this.readyState.set(true);
    });
  }

  private createKey(
    productId: number,
    variant: ProductVariant
  ): string {

    return JSON.stringify([
      productId,
      variant.size?.trim().toLowerCase() ?? '',
      variant.color?.trim().toLowerCase() ?? ''
    ]);
  }

  private quantityLimit(
    product: Product
  ): number {

    return Math.min(
      this.maximumQuantity,
      Math.max(0, Math.floor(product.stock))
    );
  }

  add(
    product: Product,
    quantity = 1,
    variant: ProductVariant = {}
  ): boolean {

    if (
      !this.ready() ||
      !this.isValidProduct(product) ||
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      return false;
    }

    const limit = this.quantityLimit(product);

    if (limit === 0) {
      return false;
    }

    const key = this.createKey(
      product.id,
      variant
    );

    const existing = this.items().find(
      item => item.key === key
    );

    const nextQuantity =
      (existing?.quantity ?? 0) + quantity;

    if (nextQuantity > limit) {
      return false;
    }

    if (existing) {

      this.itemState.update(items =>
        items.map(item =>
          item.key === key
            ? {
                ...item,
                product: { ...product },
                quantity: nextQuantity
              }
            : item
        )
      );

    } else {

      this.itemState.update(items => [
        ...items,
        {
          key,
          product: { ...product },
          variant: { ...variant },
          quantity
        }
      ]);
    }

    this.persist();

    return true;
  }

  updateQuantity(
    key: string,
    quantity: number
  ): boolean {

    if (
      !this.ready() ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      return false;
    }

    const item = this.items().find(
      value => value.key === key
    );

    if (
      !item ||
      quantity > this.quantityLimit(item.product)
    ) {
      return false;
    }

    this.itemState.update(items =>
      items.map(value =>
        value.key === key
          ? { ...value, quantity }
          : value
      )
    );

    this.persist();

    return true;
  }

  increase(key: string): void {

    const item = this.items().find(
      value => value.key === key
    );

    if (item) {

      this.updateQuantity(
        key,
        item.quantity + 1
      );
    }
  }

  decrease(key: string): void {

    const item = this.items().find(
      value => value.key === key
    );

    if (item && item.quantity > 1) {

      this.updateQuantity(
        key,
        item.quantity - 1
      );
    }
  }

  remove(key: string): void {

    if (!this.ready()) {
      return;
    }

    this.itemState.update(items =>
      items.filter(item => item.key !== key)
    );

    this.persist();
  }

  clear(): void {

    if (!this.ready()) {
      return;
    }

    this.itemState.set([]);

    this.persist();
  }

  canIncrease(item: CartItem): boolean {

    return item.quantity <
      this.quantityLimit(item.product);
  }

  private persist(): void {

    const data: CartStorage = {
      version: 1,
      items: this.items()
    };

    this.persistenceFailed.set(
      !this.storage.set(this.storageKey, data)
    );
  }

  private restoreCart(): void {

    const saved = this.storage.get<CartStorage>(
      this.storageKey
    );

    if (
      saved?.version !== 1 ||
      !Array.isArray(saved.items)
    ) {
      return;
    }

    const restored = new Map<string, CartItem>();

    for (const item of saved.items) {

      if (
        !item ||
        !this.isValidProduct(item.product) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
      ) {
        continue;
      }

      const variant: ProductVariant = {
        size:
          typeof item.variant?.size === 'string'
            ? item.variant.size
            : undefined,

        color:
          typeof item.variant?.color === 'string'
            ? item.variant.color
            : undefined
      };

      const limit =
        this.quantityLimit(item.product);

      if (limit < 1) {
        continue;
      }

      const key = this.createKey(
        item.product.id,
        variant
      );

      const existing = restored.get(key);

      restored.set(key, {
        key,
        product: item.product,
        variant,
        quantity: Math.min(
          limit,
          item.quantity +
            (existing?.quantity ?? 0)
        )
      });
    }

    this.itemState.set([
      ...restored.values()
    ]);
  }

  private isValidProduct(
    product: Product
  ): boolean {

    return !!product &&
      Number.isSafeInteger(product.id) &&
      product.id > 0 &&
      typeof product.name === 'string' &&
      typeof product.slug === 'string' &&
      typeof product.image === 'string' &&
      Number.isFinite(product.price) &&
      product.price >= 0 &&
      Number.isSafeInteger(product.stock) &&
      product.stock >= 0;
  }
}