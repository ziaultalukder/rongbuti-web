import { Component, HostListener, computed, inject, output, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProductService } from '../../../../core/services/product.service';
import type { Product } from '../../../../core/models/product.model';
import { Icon } from '../../../../shared/components/icon/icon';

@Component({
  selector: 'app-header-search',
  standalone: true,
  imports: [CurrencyPipe, Icon],
  templateUrl: './header-search.html',
  styleUrl: './header-search.scss'
})
export class HeaderSearch {
  private readonly router = inject(Router);
  private readonly catalog = inject(ProductService);
  readonly opened = output<void>();
  readonly query = signal('');
  readonly open = signal(false);
  readonly activeIndex = signal(-1);
  readonly failedImages = signal<readonly string[]>([]);
  readonly matches = computed(() => this.catalog.search(this.query()));
  readonly suggestions = computed(() => this.matches().slice(0, 6));
  readonly show = computed(() => this.open() && !!this.query().trim());
  readonly activeId = computed(() =>
    this.show() && this.activeIndex() >= 0
      ? 'header-search-result-' + this.activeIndex() : null
  );

  constructor() {
    this.syncQuery();
    this.router.events.pipe(takeUntilDestroyed()).subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.dismiss();
        this.syncQuery();
      }
    });
  }

  private syncQuery(): void {
    const tree = this.router.parseUrl(this.router.url);
    const path = tree.root.children['primary']?.segments.map(segment => segment.path).join('/');
    this.query.set(path === 'search' ? String(tree.queryParamMap.get('q') ?? '') : '');
  }

  update(value: string): void {
    this.query.set(value);
    this.activeIndex.set(-1);
    this.activate();
  }

  activate(): void {
    this.open.set(true);
    this.opened.emit();
  }

  dismiss(): void {
    this.open.set(false);
    this.activeIndex.set(-1);
  }

  search(): void {
    const query = this.query().trim();
    if (!query) return;
    this.dismiss();
    void this.router.navigate(['/search'], { queryParams: { q: query } });
  }

  select(product: Product): void {
    this.dismiss();
    void this.router.navigate(['/product', product.slug]);
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.dismiss();
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!this.query().trim()) return;
      event.preventDefault();
      this.activate();
      const count = this.suggestions().length;
      if (!count) return;
      const current = this.activeIndex();
      this.activeIndex.set(event.key === 'ArrowDown'
        ? (current + 1) % count
        : current <= 0 ? count - 1 : current - 1);
    } else if (event.key === 'Enter' && this.show() && this.activeIndex() >= 0) {
      const product = this.suggestions()[this.activeIndex()];
      if (product) {
        event.preventDefault();
        this.select(product);
      }
    }
  }

  imageFor(product: Product): string {
    return product.image || product.images?.[0] || '';
  }

  imageFailed(url: string): void {
    this.failedImages.update(images => images.includes(url) ? images : [...images, url]);
  }

  @HostListener('document:click', ['$event'])
  outsideClick(event: MouseEvent): void {
    if (!(event.target instanceof Element) || !event.target.closest('app-header-search')) this.dismiss();
  }

  @HostListener('focusout', ['$event'])
  focusOut(event: FocusEvent): void {
    if (!(event.relatedTarget instanceof Element) || !event.relatedTarget.closest('app-header-search')) this.dismiss();
  }
}
