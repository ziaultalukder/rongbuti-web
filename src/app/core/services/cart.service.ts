import {
  Injectable,
  afterNextRender,
  computed,
  inject,
  signal
} from '@angular/core';

import type {
  Product,
  ProductVariant
} from '../models/product.model';

import { getVariantSellingPrice } from '../models/product-variant.model';
import type {
  ProductColorVariant,
  ProductSizeVariant,
  ProductVariantImage
} from '../models/product-variant.model';

import type {
  CartItem,
  CartStorage,
  CartSummary
} from '../models/cart.model';

import {
  BrowserStorageService
} from './browser-storage.service';
import { ToastService } from './toast.service';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private readonly storage =
    inject(BrowserStorageService);

  private readonly toast = inject(ToastService);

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

  private normalize(value: unknown): string {
    return typeof value === 'string'
      ? value.trim().toLowerCase()
      : '';
  }

  private createKey(
    productId: number,
    variant: ProductVariant
  ): string {
    return variant.productVariantId !== undefined
      ? JSON.stringify([productId, 'variant', variant.productDetailsId, variant.productVariantId])
      : JSON.stringify([
          productId,
          this.normalize(variant.size),
          this.normalize(variant.color)
        ]);
  }

  private quantityLimit(product: Product): number {
    return Math.min(
      this.maximumQuantity,
      Math.max(0, Math.floor(product.stock))
    );
  }

  // Resolve the selected SKU from product data, not from caller-supplied prices.
  // Legacy size/color carts can be restored only when the selection is unique.
  private resolveSelection(
    product: Product,
    selection: ProductVariant,
    restoreLegacy = false
  ): { product: Product; variant: ProductVariant } | null {
    if (!this.isValidProduct(product) || !selection) return null;

    if (product.productDetails === undefined) {
      if (selection.productVariantId !== undefined ||
          selection.productDetailsId !== undefined) return null;

      return {
        product: { ...product },
        variant: {
          size: typeof selection.size === 'string' ? selection.size : undefined,
          color: typeof selection.color === 'string' ? selection.color : undefined
        }
      };
    }

    if (!Array.isArray(product.productDetails)) return null;

    const hasIds = selection.productDetailsId !== undefined ||
      selection.productVariantId !== undefined;

    if (hasIds) {
      if (!Number.isSafeInteger(selection.productDetailsId) ||
          !Number.isSafeInteger(selection.productVariantId) ||
          selection.productDetailsId! <= 0 ||
          selection.productVariantId! <= 0) return null;
    } else if (!restoreLegacy || !this.normalize(selection.color) ||
               !this.normalize(selection.size)) {
      return null;
    }

    const colors: readonly ProductColorVariant[] = product.productDetails;
    const matches = colors.flatMap(color => {
      if (!color || color.productId !== product.id ||
          !Number.isSafeInteger(color.id) || color.id <= 0 ||
          typeof color.name !== 'string' ||
          !Array.isArray(color.productVariants)) return [];

      const selectedColor = hasIds
        ? color.id === selection.productDetailsId
        : this.normalize(color.name) === this.normalize(selection.color);
      if (!selectedColor) return [];

      const variants: readonly ProductSizeVariant[] = color.productVariants;
      return variants
        .filter(variant => variant &&
          variant.productDetailsId === color.id &&
          (hasIds
            ? variant.id === selection.productVariantId
            : this.normalize(variant.size) === this.normalize(selection.size)))
        .map(variant => ({ color, variant }));
    });

    const match = matches[0];
    if (matches.length !== 1 || !match) return null;
    const { color, variant } = match;

    if (!Number.isSafeInteger(variant.id) || variant.id <= 0 ||
        !Number.isSafeInteger(variant.quantity) || variant.quantity < 0 ||
        !Number.isFinite(variant.regularPrice) || variant.regularPrice < 0 ||
        typeof variant.size !== 'string' ||
        typeof variant.sku !== 'string' ||
        !variant.sku.trim()) return null;

    const colorImages: readonly ProductVariantImage[] = Array.isArray(color.productImages) ? color.productImages : [];
    const images = colorImages
      .map(item => item?.image)
      .filter((image): image is string => typeof image === 'string' && !!image.trim());
    const price = getVariantSellingPrice(variant);

    return {
      // Existing cart and checkout templates can keep using product.price,
      // product.image and product.stock. This is a cart snapshot only.
      product: {
        ...product,
        price,
        originalPrice: variant.regularPrice > price ? variant.regularPrice : undefined,
        stock: variant.quantity,
        image: images[0] ?? product.image,
        images: images.length ? images : product.images,
        sku: variant.sku
      },
      variant: {
        productDetailsId: color.id,
        productVariantId: variant.id,
        size: variant.size,
        color: color.name,
        sku: variant.sku
      }
    };
  }

  remainingQuantity(product: Product, variant: ProductVariant = {}): number {
    const resolved = this.resolveSelection(product, variant);
    if (!resolved) return 0;

    const key = this.createKey(product.id, resolved.variant);
    const inCart = this.items().find(item => item.key === key)?.quantity ?? 0;
    return Math.max(0, this.quantityLimit(resolved.product) - inCart);
  }

  add(
    product: Product,
    quantity = 1,
    variant: ProductVariant = {}
  ): boolean {
    if (!this.ready() || !Number.isInteger(quantity) || quantity <= 0) {
      return false;
    }

    const resolved = this.resolveSelection(product, variant);
    if (!resolved) return false;

    const key = this.createKey(product.id, resolved.variant);
    const existing = this.items().find(item => item.key === key);
    const nextQuantity = (existing?.quantity ?? 0) + quantity;

    if (nextQuantity > this.quantityLimit(resolved.product)) return false;

    const nextItem: CartItem = {
      key,
      ...resolved,
      quantity: nextQuantity
    };

    this.itemState.update(items => existing
      ? items.map(item => item.key === key ? nextItem : item)
      : [...items, nextItem]);

    this.persist();
    this.toast.show(this.persistenceFailed()
      ? 'Added to cart, but changes could not be saved in this browser.'
      : product.name + ' added to your cart.',
      this.persistenceFailed() ? 'warning' : 'success');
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

    const existed = this.items().some(item => item.key === key);

    this.itemState.update(items =>
      items.filter(item => item.key !== key)
    );

    this.persist();
    if (existed) this.toast.show(this.persistenceFailed()
      ? 'Item removed, but changes could not be saved in this browser.'
      : 'Item removed from your cart.',
      this.persistenceFailed() ? 'warning' : 'info');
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

      const resolved = this.resolveSelection(
        item.product,
        item.variant ?? {},
        true
      );

      if (!resolved) continue;

      const limit = this.quantityLimit(resolved.product);
      if (limit < 1) continue;

      const key = this.createKey(item.product.id, resolved.variant);
      const existing = restored.get(key);

      restored.set(key, {
        key,
        ...resolved,
        quantity: Math.min(limit, item.quantity + (existing?.quantity ?? 0))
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