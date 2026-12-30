import {
  Component,
  HostListener,
  inject,
  signal,
  viewChild
} from '@angular/core';

import {
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import { HeaderSearch } from './components/header-search/header-search';
import { WishlistService } from '../../core/services/wishlist.service';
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
    HeaderSearch,
    Icon,
    CategoryMenu,
    CategoryMenuItem,
    CartPopup
  ],
  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class Header {

  private readonly search = viewChild(HeaderSearch);
  readonly wishlist = inject(WishlistService);

  readonly categoryService = inject(CategoryService);

  readonly activePanel = signal<HeaderPanel>(null);

  readonly cartService = inject(CartService);

  readonly cartCount = this.cartService.itemCount;

  readonly categories = this.categoryService.categories;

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

    this.search()?.dismiss();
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
    this.search()?.dismiss();
  }

  onSearchOpened(): void {
    this.activePanel.set(null);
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