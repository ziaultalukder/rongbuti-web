import {
  Component,
  inject
} from '@angular/core';

import {
  CurrencyPipe
} from '@angular/common';

import { RouterLink } from '@angular/router';

import {
  CartService
} from '../../core/services/cart.service';

import {
  CartItem
} from '../../shared/components/cart-item/cart-item';

import { LoadingSkeleton } from '../../shared/components/loading-skeleton/loading-skeleton';
import { CollectionState } from '../../shared/components/collection-state/collection-state';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [
    CurrencyPipe,
    RouterLink,
    CartItem,
    LoadingSkeleton,
    CollectionState
  ],
  templateUrl: './cart.html',
  styleUrl: './cart.scss'
})
export class Cart {

  readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);

  clearCart(): void {
    if (!this.cart.ready() || this.cart.isEmpty()) return;
    this.cart.clear();
    this.toast.show(this.cart.persistenceFailed()
      ? 'Cart cleared, but changes could not be saved in this browser.'
      : 'Shopping cart cleared.',
      this.cart.persistenceFailed() ? 'warning' : 'info');
  }
}