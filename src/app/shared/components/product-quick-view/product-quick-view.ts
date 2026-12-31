import {
  Component, ElementRef, afterNextRender, computed, effect, inject,
  input, output, signal, viewChild
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import type { Product, ProductVariant } from '../../../core/models/product.model';
import { getVariantSellingPrice } from '../../../core/models/product-variant.model';
import type { ProductColorVariant, ProductSizeVariant } from '../../../core/models/product-variant.model';
import { CartService } from '../../../core/services/cart.service';
import { Icon } from '../icon/icon';

interface ColorOption {
  readonly key: string;
  readonly name: string;
  readonly code: string;
  readonly detail: ProductColorVariant | null;
}

interface SizeOption {
  readonly size: string;
  readonly variant: ProductSizeVariant | null;
  readonly available: boolean;
}

const COLOR_MAP: Readonly<Record<string, string>> = {
  green: '#176B52', black: '#222222', white: '#FFFFFF',
  blue: '#31578A', beige: '#D9C6AA', red: '#DC2626',
  yellow: '#EAB308', gray: '#6B7280', grey: '#6B7280',
  pink: '#EC4899', brown: '#92400E', navy: '#172554',
  orange: '#F97316', purple: '#9333EA'
};

function colorCode(value: string, name: string): string {
  const code = value.trim();
  return /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(code)
    ? code : COLOR_MAP[name.trim().toLowerCase()] ?? '#E5E7EB';
}

function getColors(product: Product): readonly ColorOption[] {
  if (product.productDetails !== undefined) {
    return (product.productDetails ?? []).map(detail => ({
      key: 'id:' + detail.id,
      name: detail.name,
      code: colorCode(detail.code ?? '', detail.name),
      detail
    }));
  }
  return [...new Set(product.colors ?? [])].map(name => ({
    key: 'name:' + name, name, code: colorCode('', name), detail: null
  }));
}

@Component({
  selector: 'app-product-quick-view',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, Icon],
  templateUrl: './product-quick-view.html',
  styleUrl: './product-quick-view.scss'
})
export class ProductQuickView {
  readonly product = input.required<Product>();
  readonly closed = output<void>();

  readonly cart = inject(CartService);
  private readonly router = inject(Router);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('quickViewDialog');

  readonly selectedColorKey = signal('');
  readonly selectedSize = signal('');
  readonly quantity = signal(1);
  readonly selectedImageIndex = signal(0);
  readonly message = signal('');
  readonly messageType = signal<'success' | 'error'>('success');
  private readonly failedImages = signal<readonly string[]>([]);

  readonly hasVariants = computed(() => this.product().productDetails !== undefined);
  readonly colors = computed(() => getColors(this.product()));
  readonly selectedColor = computed(() =>
    this.colors().find(color => color.key === this.selectedColorKey()) ?? null
  );

  readonly sizes = computed<readonly SizeOption[]>(() => {
    const product = this.product();
    if (!this.hasVariants()) {
      return [...new Set(product.sizes ?? [])].map(size => ({
        size, variant: null, available: product.stock > 0
      }));
    }

    // Keep the full size list visible. Missing or sold-out sizes are disabled
    // for the current color, exactly as on the Product Details page.
    const allSizes = [...new Set((product.productDetails ?? [])
      .flatMap(color => color.productVariants.map(variant => variant.size)))];
    const selected = this.selectedColor()?.detail?.productVariants ?? [];
    return allSizes.map(size => {
      const matches = selected.filter(variant => variant.size === size);
      const variant = matches.length === 1 ? matches[0] ?? null : null;
      return { size, variant, available: !!variant && variant.quantity > 0 };
    });
  });

  readonly selectedVariant = computed(() =>
    this.sizes().find(option => option.size === this.selectedSize())?.variant ?? null
  );

  readonly selectionComplete = computed(() => this.hasVariants()
    ? !!this.selectedColor()?.detail && !!this.selectedVariant()
    : (!this.colors().length || !!this.selectedColor()) &&
      (!this.sizes().length || this.sizes().some(option => option.size === this.selectedSize()))
  );

  readonly images = computed<readonly string[]>(() => {
    const product = this.product();
    const colorImages = (this.selectedColor()?.detail?.productImages ?? [])
      .map(item => item.image).filter(image => !!image?.trim());
    // Do not mix photos of different colors. Use general product photos
    // only when the selected color has no gallery.
    return [...new Set(colorImages.length ? colorImages
      : [product.image, ...(product.images ?? [])].filter(image => !!image?.trim()))];
  });

  readonly activeImage = computed(() =>
    this.images()[this.selectedImageIndex()] ?? this.images()[0] ?? ''
  );

  readonly currentStock = computed(() => {
    if (!this.hasVariants()) return this.product().stock;
    return this.selectedVariant()?.quantity ??
      (this.selectedColor()?.detail?.productVariants ?? [])
        .reduce((sum, variant) => sum + Math.max(0, variant.quantity), 0);
  });

  readonly priceRange = computed(() => {
    const variants = this.selectedColor()?.detail?.productVariants ?? [];
    const available = variants.filter(variant => variant.quantity > 0);
    const values = (available.length ? available : variants)
      .map(variant => getVariantSellingPrice(variant));
    const fallback = this.product().price;
    return {
      min: values.length ? Math.min(...values) : fallback,
      max: values.length ? Math.max(...values) : fallback
    };
  });

  readonly currentPrice = computed(() => {
    const variant = this.selectedVariant();
    return variant ? getVariantSellingPrice(variant)
      : this.hasVariants() ? this.priceRange().min : this.product().price;
  });

  readonly originalPrice = computed(() => this.hasVariants()
    ? this.selectedVariant()?.regularPrice ?? 0 : this.product().originalPrice ?? 0
  );

  readonly discount = computed(() => {
    const original = this.originalPrice();
    return original > this.currentPrice()
      ? Math.round((original - this.currentPrice()) / original * 100) : 0;
  });

  readonly currentSku = computed(() => this.hasVariants()
    ? this.selectedVariant()?.sku ?? '' : this.product().sku ?? ''
  );

  readonly cartSelection = computed<ProductVariant>(() => {
    const color = this.selectedColor();
    const variant = this.selectedVariant();
    return {
      color: color?.name,
      size: this.selectedSize() || undefined,
      productDetailsId: color?.detail?.id,
      productVariantId: variant?.id,
      sku: variant?.sku
    };
  });

  // Use the same cart's per-SKU remaining-stock and quantity-limit
  // calculation as Product Details. Never trust a caller-supplied price.
  readonly maximumQuantity = computed(() =>
    this.selectionComplete() && this.currentStock() > 0
      ? this.cart.remainingQuantity(this.product(), this.cartSelection()) : 0
  );

  readonly canPurchase = computed(() => this.cart.ready() &&
    this.selectionComplete() && Number.isInteger(this.quantity()) &&
    this.quantity() >= 1 && this.quantity() <= this.maximumQuantity());

  readonly totalPrice = computed(() => this.currentPrice() * this.quantity());

  constructor() {
    effect(() => {
      const product = this.product();
      const colors = getColors(product);
      const defaultColor = colors.find(color =>
        color.detail?.productVariants.some(variant => variant.quantity > 0)
      ) ?? colors[0];

      // Each opening/product change starts fresh, with a color but no size.
      this.selectedColorKey.set(defaultColor?.key ?? '');
      this.selectedSize.set('');
      this.selectedImageIndex.set(0);
      this.quantity.set(1);
      this.failedImages.set([]);
      this.message.set('');
    });

    effect(() => {
      const max = this.maximumQuantity();
      if (max > 0 && this.quantity() > max) this.quantity.set(max);
    });

    afterNextRender(() => {
      const element = this.dialog().nativeElement;
      if (!element.open) element.showModal();
    });
  }

  selectColor(key: string): void {
    if (key === this.selectedColorKey() || !this.colors().some(color => color.key === key)) return;
    this.selectedColorKey.set(key);
    this.selectedSize.set('');
    this.selectedImageIndex.set(0);
    this.quantity.set(1);
    this.message.set('');
  }

  selectSize(size: string): void {
    if (!this.sizes().some(option => option.size === size && option.available)) return;
    this.selectedSize.set(size);
    this.quantity.set(1);
    this.message.set('');
  }

  selectImage(index: number): void {
    if (index >= 0 && index < this.images().length) this.selectedImageIndex.set(index);
  }

  changeImage(direction: number): void {
    const count = this.images().length;
    if (count > 1) this.selectedImageIndex.update(index => (index + direction + count) % count);
  }

  markImageFailed(image: string): void {
    this.failedImages.update(images => images.includes(image) ? images : [...images, image]);
  }

  isImageAvailable(image: string): boolean {
    return !!image && !this.failedImages().includes(image);
  }

  increaseQuantity(): void {
    if (this.quantity() < this.maximumQuantity()) this.quantity.update(value => value + 1);
  }

  decreaseQuantity(): void {
    if (this.quantity() > 1) this.quantity.update(value => value - 1);
  }

  private showError(message: string): false {
    this.messageType.set('error');
    this.message.set(message);
    return false;
  }

  addToCart(): boolean {
    this.message.set('');
    if (!this.cart.ready()) return this.showError('Shopping cart is loading. Please try again.');
    if (this.currentStock() <= 0) return this.showError('This selection is currently out of stock.');
    if (!this.selectionComplete()) return this.showError('Please select the required color and size.');
    if (!this.canPurchase()) return this.showError('Stock or cart quantity limit reached.');

    if (!this.cart.add(this.product(), this.quantity(), this.cartSelection())) {
      return this.showError('Unable to add product. Stock or cart quantity limit reached.');
    }

    this.quantity.set(1);
    this.messageType.set('success');
    this.message.set(this.cart.persistenceFailed()
      ? 'Added to cart, but changes could not be saved in this browser.'
      : 'Product added to your shopping cart.');
    return true;
  }

  buyNow(): void {
    if (this.addToCart()) {
      this.close();
      void this.router.navigate(['/checkout']);
    }
  }

  close(): void {
    this.dialog().nativeElement.close();
  }

  onDialogClose(): void {
    this.closed.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) this.close();
  }
}
