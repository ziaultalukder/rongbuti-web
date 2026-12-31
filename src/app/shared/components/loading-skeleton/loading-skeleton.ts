import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-loading-skeleton',
  standalone: true,
  templateUrl: './loading-skeleton.html',
  styleUrl: './loading-skeleton.scss'
})
export class LoadingSkeleton {
  readonly label = input('Loading products');
  readonly variant = input<'products' | 'cart'>('products');
  readonly count = input(4);
  readonly items = computed(() => {
    const requested = this.count();
    const count = Number.isFinite(requested) ? Math.max(1, Math.min(12, Math.floor(requested))) : 4;
    return Array.from({ length: count }, (_, index) => index);
  });
}
