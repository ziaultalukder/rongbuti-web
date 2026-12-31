import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Product } from '../../core/models/product.model';
import { ProductService } from '../../core/services/product.service';
import { WishlistService } from '../../core/services/wishlist.service';
import { CartService } from '../../core/services/cart.service';
import { ProductCard } from '../../shared/components/product-card/product-card';
import { Icon } from '../../shared/components/icon/icon';
import { LoadingSkeleton } from '../../shared/components/loading-skeleton/loading-skeleton';
import { CollectionState } from '../../shared/components/collection-state/collection-state';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [RouterLink, ProductCard, Icon, LoadingSkeleton, CollectionState],
  templateUrl: './wishlist.html',
  styleUrl: './wishlist.scss'
})
export class Wishlist {
  readonly wishlist = inject(WishlistService);
  readonly cart = inject(CartService);
  private readonly catalog = inject(ProductService);
  readonly confirmClear = signal(false);
  readonly message = signal('');
  readonly error = signal(false);

  readonly products = computed(() => {
    const catalog = new Map(this.catalog.products().map(product => [product.id, product]));
    return this.wishlist.items().flatMap(id => {
      const product = catalog.get(id);
      return product ? [product] : [];
    });
  });

  readonly unavailableIds = computed(() => {
    const available = new Set(this.products().map(product => product.id));
    return this.wishlist.items().filter(id => !available.has(id));
  });

  requiresSelection(product: Product): boolean {
    return product.productDetails !== undefined ||
      !!product.colors?.length || !!product.sizes?.length;
  }

  addToCart(product: Product): void {
    // Never invent a color/size or bypass the existing variant-ID validation.
    if (this.requiresSelection(product)) return;
    const added = this.cart.add(product, 1);
    this.error.set(!added);
    this.message.set(added
      ? product.name + ' added to your cart.'
      : 'Unable to add this product. Check stock or your cart quantity.');
  }

  removeUnavailable(): void {
    for (const id of this.unavailableIds()) this.wishlist.remove(id);
  }

  clear(): void {
    this.wishlist.clear();
    this.confirmClear.set(false);
    this.message.set('');
  }
}
