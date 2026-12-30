import { Component, computed, effect, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { toSignal } from '@angular/core/rxjs-interop';
import { ProductService } from '../../../../core/services/product.service';
import { CartService } from '../../../../core/services/cart.service';
import { WishlistService } from '../../../../core/services/wishlist.service';
import { ProductCard } from '../../../../shared/components/product-card/product-card';
import { Icon } from '../../../../shared/components/icon/icon';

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
    Icon
  ],
  templateUrl: './product-details.html',
  styleUrl: './product-details.scss'
})
export class ProductDetails {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);
  private readonly titleService = inject(Title);
  private readonly metaService = inject(Meta);
  readonly cart = inject(CartService);
  readonly imageZoomed = signal(false);
  readonly zoomOrigin = signal('50% 50%');
  readonly wishlist = inject(WishlistService);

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

  readonly images = computed(() => {

    const product = this.product();

    if (!product) {
      return [];
    }

    return [
      ...new Set([
        product.image,
        ...(product.images ?? [])
      ].filter(Boolean))
    ];
  });

  readonly activeImage = computed(() =>

    this.images()[this.selectedImageIndex()]
    ?? this.images()[0]
    ?? ''

  );

  /* Product pricing */

  readonly discount = computed(() => {

    const product = this.product();

    if (
      !product?.originalPrice ||
      product.originalPrice <= product.price
    ) {
      return 0;
    }

    return Math.round(

      (
        (product.originalPrice - product.price) /
        product.originalPrice
      ) * 100

    );
  });

  readonly totalPrice = computed(() =>

    (this.product()?.price ?? 0) *
    this.quantity()

  );

  readonly maximumQuantity = computed(() =>

    Math.min(
      10,
      Math.max(0, this.product()?.stock ?? 0)
    )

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

      this.selectedSize.set('');
      this.selectedColor.set('');
      this.quantity.set(1);
      this.selectedImageIndex.set(0);
      this.activeTab.set('description');
      this.failedImages.set([]);
      this.message.set('');

    });

    /* Dynamic SEO */

    effect(() => {

      const product = this.product();

      if (!product) {

        this.titleService.setTitle(
          'Product Not Found | Rongbuti'
        );

        this.metaService.updateTag({
          name: 'description',
          content: 'Product not found.'
        });

        return;
      }

      this.titleService.setTitle(
        `${product.name} | Rongbuti Store`
      );

      this.metaService.updateTag({

        name: 'description',

        content:
          product.description ??
          `Explore ${product.name} at Rongbuti Store.`

      });

    });
  }

  selectSize(size: string): void {

    if (
      !this.product()?.sizes?.includes(size)
    ) {
      return;
    }

    this.selectedSize.set(size);

    this.message.set('');
  }

  selectColor(color: string): void {

    if (
      !this.product()?.colors?.includes(color)
    ) {
      return;
    }

    this.selectedColor.set(color);

    this.message.set('');
  }

  selectImage(index: number): void {

    if (
      index >= 0 &&
      index < this.images().length
    ) {

      this.selectedImageIndex.set(index);
    }
  }

  nextImage(): void {

    const count = this.images().length;

    if (count > 1) {

      this.selectedImageIndex.update(
        index => (index + 1) % count
      );
    }
  }

  previousImage(): void {

    const count = this.images().length;

    if (count > 1) {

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

    return this.colorMap[color.toLowerCase()]
      ?? '#E5E7EB';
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

    if (product.stock <= 0) {

      this.showError(
        'This product is currently out of stock.'
      );

      return false;
    }

    if (
      product.sizes?.length &&
      !product.sizes.includes(this.selectedSize())
    ) {

      this.showError('Please select a size.');

      return false;
    }

    if (
      product.colors?.length &&
      !product.colors.includes(this.selectedColor())
    ) {

      this.showError('Please select a color.');

      return false;
    }

    if (
      this.quantity() < 1 ||
      this.quantity() > this.maximumQuantity()
    ) {

      this.showError(
        'Please select a valid quantity.'
      );

      return false;
    }

    const added = this.cart.add(

      product,

      this.quantity(),

      {
        size: this.selectedSize() || undefined,
        color: this.selectedColor() || undefined
      }

    );

    if (!added) {

      this.showError(
        'Unable to add product. ' +
        'Stock or cart quantity limit reached.'
      );

      return false;
    }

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