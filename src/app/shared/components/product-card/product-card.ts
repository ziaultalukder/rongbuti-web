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

  readonly wishlist = inject(WishlistService);

  readonly quickViewOpen = signal(false);

  private readonly failedImages =
    signal<readonly string[]>([]);

  readonly isWishlisted = computed(() =>
    this.wishlist.contains(this.product().id)
  );

  readonly primaryImage = computed(() =>
    this.product().image ||
    this.product().images?.[0] ||
    ''
  );

  readonly secondaryImage = computed(() =>

    this.product().images?.find(
      image => image !== this.primaryImage()
    ) ?? ''

  );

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

    this.wishlist.toggle(this.product().id);
  }

  openQuickView(): void {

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