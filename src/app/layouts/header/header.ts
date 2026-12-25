import {
  Component,
  HostListener,
  inject,
  signal
} from '@angular/core';

import {
  Router,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import { FormsModule } from '@angular/forms';
import { Icon } from '../../shared/components/icon/icon';
import { CategoryService } from '../../core/services/category.service';
import { CategoryMenu } from './components/category-menu/category-menu';
import { CategoryMenuItem } from './components/category-menu-item/category-menu-item';
import { CartService} from '../../core/services/cart.service';
import { CartPopup} from './components/cart-popup/cart-popup';

type HeaderPanel =
  | 'account'
  | 'cart'
  | 'categories'
  | 'mobile'
  | null;

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    FormsModule,
    Icon,
    CategoryMenu,
    CategoryMenuItem,
    CartPopup
  ],
  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class Header {

  private readonly router = inject(Router);

  readonly categoryService = inject(CategoryService);

  readonly activePanel = signal<HeaderPanel>(null);

  readonly cartService = inject(CartService);

  readonly cartCount = this.cartService.itemCount;

  readonly categories = this.categoryService.categories;

  searchQuery = '';

  readonly navigation = [
    { label: 'Home', route: '/' },
    { label: 'New Arrivals', route: '/new-arrivals' },
    { label: 'Trending', route: '/trending' },
    { label: 'Fashion', route: '/fashion' },
    { label: 'Electronics', route: '/electronics' },
    { label: 'Offers', route: '/offers' }
  ];

  togglePanel(
    panel: Exclude<HeaderPanel, null>
  ): void {

    const nextPanel =
      this.activePanel() === panel
        ? null
        : panel;

    this.activePanel.set(nextPanel);

    if (
      nextPanel === 'categories' ||
      nextPanel === 'mobile'
    ) {
      this.categoryService.loadCategories();
    }
  }

  closePanels(): void {

    this.activePanel.set(null);
  }

  searchProducts(): void {

    const query = this.searchQuery.trim();

    if (!query) {
      return;
    }

    this.closePanels();

    void this.router.navigate(['/search'], {
      queryParams: {
        q: query
      }
    });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {

    this.closePanels();
  }

  @HostListener('document:click', ['$event'])
  onOutsideClick(event: MouseEvent): void {

    const target = event.target as Element | null;

    if (target && !target.closest('app-header')) {

      this.closePanels();
    }
  }
}