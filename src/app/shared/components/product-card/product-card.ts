import {
  Component,
  computed,
  inject,
  input,
  signal
} from '@angular/core';

import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import {
  Product
} from '../../../core/models/product.model';

import {
  WishlistService
} from '../../../core/services/wishlist.service';

import { Icon } from '../icon/icon';
import { RecentProductsService } from '../../../core/services/recent-products.service';

import {
  ProductQuickView
} from '../product-quick-view/product-quick-view';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [
    CurrencyPipe,
    RouterLink,
    Icon,
    ProductQuickView
  ],
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss'
})
export class ProductCard {

  readonly product = input.required<Product>();
  // The homepage API supplies summaries only, never purchase-ready SKU data.
  readonly summaryOnly = input(false);

  readonly wishlist = inject(WishlistService);
  private readonly recent = inject(RecentProductsService);

  readonly quickViewOpen = signal(false);

  private readonly failedImages =
    signal<readonly string[]>([]);

  readonly isWishlisted = computed(() =>
    !this.summaryOnly() && this.wishlist.contains(this.product().id)
  );

  // Use the catalog thumbnail/gallery first, then a stocked color's real
  // gallery if the thumbnail is missing or cannot be loaded.
  private readonly displayImages = computed<readonly string[]>(() => {
    const product = this.product();
    const rootImages = [...new Set([product.image, ...(product.images ?? [])])]
      .filter(image => !!image?.trim() && this.isImageAvailable(image));
    if (rootImages.length) return rootImages;

    const colors = product.productDetails ?? [];
    const defaultColor = colors.find(color =>
      color.productVariants.some(variant => variant.quantity > 0)
    ) ?? colors[0];
    return [...new Set((defaultColor?.productImages ?? []).map(item => item.image))]
      .filter(image => !!image?.trim() && this.isImageAvailable(image));
  });

  readonly primaryImage = computed(() => this.displayImages()[0] ?? '');

  readonly secondaryImage = computed(() => this.displayImages()[1] ?? '');

  readonly hasVariants = computed(() =>

    this.product().productDetails !== undefined ||
    !!this.product().sizes?.length ||
    !!this.product().colors?.length

  );

  readonly discount = computed(() => {

    const product = this.product();

    const original = product.originalPrice;

    if (!original || original <= product.price) {
      return 0;
    }

    return Math.round(
      ((original - product.price) / original) * 100
    );
  });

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

  getColor(color: string): string {

    return this.colorMap[color.toLowerCase()]
      ?? '#E5E7EB';
  }

  toggleWishlist(): void {
    if (this.summaryOnly()) return;

    this.wishlist.toggle(this.product().id);
  }

  openQuickView(): void {
    if (this.summaryOnly()) return;

    this.recent.record(this.product().id);
    this.quickViewOpen.set(true);
  }

  closeQuickView(): void {

    this.quickViewOpen.set(false);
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
}