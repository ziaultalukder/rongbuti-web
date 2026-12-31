import { Component, computed, inject, input } from '@angular/core';
import { RecentProductsService } from '../../../core/services/recent-products.service';
import { ProductService } from '../../../core/services/product.service';
import { ProductCard } from '../product-card/product-card';
import { Icon } from '../icon/icon';

@Component({
  selector: 'app-recently-viewed',
  standalone: true,
  imports: [ProductCard, Icon],
  templateUrl: './recently-viewed.html',
  styleUrl: './recently-viewed.scss'
})
export class RecentlyViewed {
  readonly excludeId = input<number | null>(null);
  readonly recent = inject(RecentProductsService);
  private readonly catalog = inject(ProductService);

  readonly products = computed(() => {
    const catalog = new Map(this.catalog.products().map(product => [product.id, product]));
    return this.recent.ids().filter(id => id !== this.excludeId()).flatMap(id => {
      const product = catalog.get(id);
      return product ? [product] : [];
    }).slice(0, 4);
  });
}
