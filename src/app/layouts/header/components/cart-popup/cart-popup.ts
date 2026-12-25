import {
  Component,
  inject,
  output
} from '@angular/core';

import {
  CurrencyPipe
} from '@angular/common';

import { RouterLink } from '@angular/router';

import {
  CartService
} from '../../../../core/services/cart.service';

import {
  Icon
} from '../../../../shared/components/icon/icon';

import {
  CartItem
} from '../../../../shared/components/cart-item/cart-item';

@Component({
  selector: 'app-cart-popup',
  standalone: true,
  imports: [
    CurrencyPipe,
    RouterLink,
    Icon,
    CartItem
  ],
  templateUrl: './cart-popup.html',
  styleUrl: './cart-popup.scss'
})
export class CartPopup {

  readonly cart = inject(CartService);

  readonly closed = output<void>();
}