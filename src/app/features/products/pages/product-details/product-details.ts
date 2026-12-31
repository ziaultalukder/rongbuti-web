import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import type { ProductVariant } from '../../../../core/models/product.model';
import { ProductService } from '../../../../core/services/product.service';
import { CartService } from '../../../../core/services/cart.service';
import { WishlistService } from '../../../../core/services/wishlist.service';
import { ProductCard } from '../../../../shared/components/product-card/product-card';
import { Icon } from '../../../../shared/components/icon/icon';
import { RecentlyViewed } from '../../../../shared/components/recently-viewed/recently-viewed';
import { RecentProductsService } from '../../../../core/services/recent-products.service';
import type { ProductColorVariant } from '../../../../core/models/product-variant.model';
import { getVariantSellingPrice } from '../../../../core/models/product-variant.model';
import { findVariantChoice } from '../../../../core/seo/product-schema';

type ProductTab =
  | 'description'
  | 'specifications'
  | 'size-guide';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [
    CurrencyPipe,
    RouterLink,
    ProductCard,
    Icon,
    RecentlyViewed
  ],
  templateUrl: './product-details.html',
  styleUrl: './product-details.scss'
})
export class ProductDetails {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);
  readonly cart = inject(CartService);
  readonly imageZoomed = signal(false);
  readonly zoomOrigin = signal('50% 50%');
  readonly wishlist = inject(WishlistService);
  private readonly recent = inject(RecentProductsService);

  readonly colorVariants = computed<readonly ProductColorVariant[]>(() => {
    return this.product()?.productDetails ?? [];
  });

  readonly selectedColorVariant = computed(() => {
    const selectedColor = this.selectedColor();
    const colors = this.colorVariants();
    return colors.find(
      color => color.name === selectedColor
    ) ?? null;
  });

  readonly availableColors = computed<readonly string[]>(() => {

    const product = this.product();
    if (!product) {
      return [];
    }

    const variants = this.colorVariants();
    if (variants.length > 0) {
      return variants.map(
        color => color.name
      );
    }
    return product.colors ?? [];
  });

  onImageMouseMove(event: MouseEvent): void {

    const container = event.currentTarget as HTMLElement;

    const rect = container.getBoundingClientRect();

    if (!rect.width || !rect.height) { return; }

    const x = Math.max(0, Math.min(100,
      ((event.clientX - rect.left) / rect.width) * 100
    )
    );

    const y = Math.max(
      0,
      Math.min(
        100,
        ((event.clientY - rect.top) / rect.height) * 100
      )
    );

    this.zoomOrigin.set(`${x}% ${y}%`);
    this.imageZoomed.set(true);
  }

  resetImageZoom(): void {
    this.imageZoomed.set(false);
    this.zoomOrigin.set('50% 50%');
  }

  private readonly params = toSignal(
    this.route.paramMap,
    {
      initialValue:
        this.route.snapshot.paramMap
    }
  );

  private readonly queryParams = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  private readonly requestedVariantId = computed(() => this.queryParams().get('variant'));

  readonly slug = computed(() =>
    this.params().get('slug') ?? ''
  );

  readonly product = computed(() =>
    this.productService.getBySlug(
      this.slug()
    )
  );

  /* Product selection */

  readonly selectedSize = signal('');

  readonly selectedColor = signal('');

  readonly quantity = signal(1);

  readonly selectedImageIndex = signal(0);

  readonly activeTab =
    signal<ProductTab>('description');

  readonly message = signal('');

  readonly messageType =
    signal<'success' | 'error'>('success');

  private readonly failedImages =
    signal<readonly string[]>([]);

  /* Image Gallery */

  readonly images = computed<readonly string[]>(() => {

    const product = this.product();

    if (!product) {
      return [];
    }

    const selectedVariant =
      this.selectedColorVariant();

    // Selected color-specific images
    if (selectedVariant) {

      const variantImages =
        selectedVariant.productImages
          .map(item => item.image)
          .filter(image => !!image?.trim());

      if (variantImages.length > 0) {

        return [...new Set(variantImages)];

      }

    }

    // Existing product images fallback
    const productImages = [

      product.image,

      ...(product.images ?? [])

    ].filter(image => !!image?.trim());

    return [...new Set(productImages)];

  });

  readonly activeImage = computed(() =>

    this.images()[this.selectedImageIndex()]
    ?? this.images()[0]
    ?? ''

  );

  /* Variant selection and pricing */
  readonly hasVariants = computed(() => this.product()?.productDetails !== undefined);

  readonly availableSizes = computed<readonly string[]>(() =>
    this.hasVariants()
      ? [...new Set(this.colorVariants().flatMap(color =>
          color.productVariants.map(variant => variant.size)))]
      : this.product()?.sizes ?? []
  );

  readonly selectedVariant = computed(() =>
    this.selectedColorVariant()?.productVariants.find(
      variant => variant.size === this.selectedSize()
    ) ?? null
  );

  isSizeAvailable(size: string): boolean {
    return this.hasVariants()
      ? !!this.selectedColorVariant()?.productVariants.some(
          variant => variant.size === size && variant.quantity > 0)
      : !!this.product()?.sizes?.includes(size) && (this.product()?.stock ?? 0) > 0;
  }

  readonly currentStock = computed(() => {
    if (!this.hasVariants()) return this.product()?.stock ?? 0;
    return this.selectedVariant()?.quantity ??
      (this.selectedColorVariant()?.productVariants ?? []).reduce(
        (sum, variant) => sum + Math.max(0, variant.quantity), 0);
  });

  readonly currentSku = computed(() => this.hasVariants()
    ? this.selectedVariant()?.sku ?? '' : this.product()?.sku ?? '');

  readonly priceRange = computed(() => {
    const variants = this.selectedColorVariant()?.productVariants ?? [];
    const available = variants.filter(v => v.quantity > 0);
    const prices = (available.length ? available : variants).map(v => getVariantSellingPrice(v));
    const fallback = this.product()?.price ?? 0;
    return { min: prices.length ? Math.min(...prices) : fallback,
      max: prices.length ? Math.max(...prices) : fallback };
  });

  readonly currentPrice = computed(() => {
    const variant = this.selectedVariant();
    return variant ? getVariantSellingPrice(variant) : this.hasVariants()
      ? this.priceRange().min : this.product()?.price ?? 0;
  });

  readonly originalPrice = computed(() => this.hasVariants()
    ? this.selectedVariant()?.regularPrice ?? 0 : this.product()?.originalPrice ?? 0);

  readonly discount = computed(() => {
    const original = this.originalPrice();
    return original > this.currentPrice()
      ? Math.round((original - this.currentPrice()) / original * 100) : 0;
  });

  readonly totalPrice = computed(() => this.currentPrice() * this.quantity());

  readonly cartSelection = computed<ProductVariant>(() => {
    const color = this.selectedColorVariant();
    const variant = this.selectedVariant();
    return {
      size: this.selectedSize() || undefined,
      color: this.selectedColor() || undefined,
      productDetailsId: color?.id,
      productVariantId: variant?.id,
      sku: variant?.sku
    };
  });

  // Remaining quantity counts units already present in the cart for this SKU.
  readonly maximumQuantity = computed(() => {
    const product = this.product();
    if (!product || (this.hasVariants() && !this.selectedVariant())) return 0;
    return this.cart.remainingQuantity(product, this.cartSelection());
  });

  readonly canPurchase = computed(() =>
    this.cart.ready() &&
    this.maximumQuantity() > 0 &&
    this.quantity() >= 1 &&
    this.quantity() <= this.maximumQuantity()
  );

  /* Wishlist */

  readonly isWishlisted = computed(() => {

    const product = this.product();

    return product
      ? this.wishlist.contains(product.id)
      : false;
  });

  /* Related Products */

  readonly relatedProducts = computed(() => {

    const product = this.product();

    return product
      ? this.productService.getRelatedProducts(
        product,
        4
      )
      : [];
  });

  readonly tabs: readonly {
    key: ProductTab;
    label: string;
  }[] = [

      {
        key: 'description',
        label: 'Description'
      },
      {
        key: 'specifications',
        label: 'Specifications'
      },
      {
        key: 'size-guide',
        label: 'Size Guide'
      }

    ];

  private readonly colorMap:
    Record<string, string> = {

      green: '#176B52',
      black: '#222222',
      white: '#FFFFFF',
      blue: '#31578A',
      beige: '#D9C6AA',
      red: '#DC2626',
      yellow: '#EAB308',
      gray: '#6B7280',
      grey: '#6B7280',
      pink: '#EC4899',
      brown: '#92400E',
      navy: '#172554',
      orange: '#F97316',
      purple: '#9333EA'

    };

  constructor() {

    /* Reset selection when product changes */

    effect(() => {

      this.slug();
      const choice = findVariantChoice(this.product(), this.requestedVariantId());
      this.selectedSize.set(choice?.variant.size ?? '');

      const colors = this.colorVariants();

      const defaultColor = colors.find(color =>
        color.productVariants.some(
          variant => variant.quantity > 0
        )
      ) ?? colors[0];

      this.selectedColor.set(
        choice?.color.name ?? defaultColor?.name ?? this.availableColors()[0] ?? ''
      );

      this.quantity.set(1);
      this.selectedImageIndex.set(0);
      this.resetImageZoom();
      this.activeTab.set('description');
      this.failedImages.set([]);
      this.message.set('');

    });

    // Keep the quantity control valid if the same SKU changes in the cart.
    effect(() => {
      const max = this.maximumQuantity();
      if (max > 0 && this.quantity() > max) {
        this.quantity.set(max);
      }
    });

    // Dynamic title, metadata and all JSON-LD are owned by SeoTitleStrategy.
    // Recording history is independent of variant query selections.
    effect(() => {
      const product = this.product();
      if (product) untracked(() => this.recent.record(product.id));
    });
  }

  selectSize(size: string): void {
    if (!this.isSizeAvailable(size)) return;
    this.selectedSize.set(size);
    this.quantity.set(1);
    this.message.set('');
  }

  selectColor(color: string): void {

    if (!this.availableColors().includes(color)) {
      return;
    }

    if (this.selectedColor() === color) {
      return;
    }

    this.selectedColor.set(color);
    this.selectedSize.set('');
    this.quantity.set(1);

    // Reset selected image
    this.selectedImageIndex.set(0);

    this.resetImageZoom();
    this.message.set('');

  }

  selectImage(index: number): void {

    if (
      index >= 0 &&
      index < this.images().length
    ) {

      this.selectedImageIndex.set(index);
      this.resetImageZoom();
    }
  }

  nextImage(): void {

    const count = this.images().length;

    if (count > 1) {

      this.resetImageZoom();
      this.selectedImageIndex.update(
        index => (index + 1) % count
      );
    }
  }

  previousImage(): void {

    const count = this.images().length;

    if (count > 1) {

      this.resetImageZoom();
      this.selectedImageIndex.update(
        index => (index - 1 + count) % count
      );
    }
  }

  markImageFailed(image: string): void {

    this.failedImages.update(images =>
      images.includes(image)
        ? images
        : [...images, image]
    );
  }

  isImageAvailable(image: string): boolean {

    return !!image &&
      !this.failedImages().includes(image);
  }

  getColor(color: string): string {

    const code = this.colorVariants().find(
      item => item.name === color
    )?.code?.trim();

    return code && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(code)
      ? code
      : this.colorMap[color.trim().toLowerCase()] ?? '#E5E7EB';
  }

  increaseQuantity(): void {

    if (
      this.quantity() <
      this.maximumQuantity()
    ) {

      this.quantity.update(value => value + 1);
    }
  }

  decreaseQuantity(): void {

    if (this.quantity() > 1) {

      this.quantity.update(value => value - 1);
    }
  }

  toggleWishlist(): void {

    const product = this.product();

    if (product) {

      this.wishlist.toggle(product.id);
    }
  }

  selectTab(tab: ProductTab): void {

    this.activeTab.set(tab);
  }

  private showError(message: string): void {

    this.messageType.set('error');

    this.message.set(message);
  }

  addToCart(): boolean {

    const product = this.product();

    this.message.set('');

    if (!product) {

      this.showError('Product not found.');

      return false;
    }

    if (!this.cart.ready()) {

      this.showError(
        'Shopping cart is loading. Please try again.'
      );

      return false;
    }

    if (this.hasVariants()) {
      if (!this.selectedColorVariant() || !this.selectedVariant()) {
        this.showError('Please select an available color and size.');
        return false;
      }

      if (this.currentStock() <= 0) {
        this.showError('This color and size is currently out of stock.');
        return false;
      }
    } else {
      if (product.stock <= 0) {
        this.showError('This product is currently out of stock.');
        return false;
      }
      if (product.sizes?.length && !product.sizes.includes(this.selectedSize())) {
        this.showError('Please select a size.');
        return false;
      }
      if (product.colors?.length && !product.colors.includes(this.selectedColor())) {
        this.showError('Please select a color.');
        return false;
      }
    }

    if (!Number.isInteger(this.quantity()) ||
        this.quantity() < 1 || this.quantity() > this.maximumQuantity()) {
      this.showError('Stock or cart quantity limit reached.');
      return false;
    }

    const added = this.cart.add(
      product,
      this.quantity(),
      this.cartSelection()
    );

    if (!added) {

      this.showError(
        'Unable to add product. ' +
        'Stock or cart quantity limit reached.'
      );

      return false;
    }

    this.quantity.set(1);
    this.messageType.set('success');

    this.message.set(
      this.cart.persistenceFailed()
        ? 'Added to cart, but changes could not be saved in this browser.'
        : 'Product added to your shopping cart.'
    );

    return true;
  }

  buyNow(): void {

    if (this.addToCart()) {

      void this.router.navigate(['/checkout']);
    }
  }
}