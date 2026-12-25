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

import {
  Icon
} from '../../shared/components/icon/icon';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [
    CurrencyPipe,
    RouterLink,
    CartItem,
    Icon
  ],
  templateUrl: './cart.html',
  styleUrl: './cart.scss'
})
export class Cart {

  readonly cart = inject(CartService);
}