import {
  Component,
  inject,
  input
} from '@angular/core';

import {
  CurrencyPipe
} from '@angular/common';

import {
  CartItem as CartItemModel
} from '../../../core/models/cart.model';

import {
  CartService
} from '../../../core/services/cart.service';

import { Icon } from '../icon/icon';

@Component({
  selector: 'app-cart-item',
  standalone: true,
  imports: [
    CurrencyPipe,
    Icon
  ],
  templateUrl: './cart-item.html',
  styleUrl: './cart-item.scss'
})
export class CartItem {

  readonly item =
    input.required<CartItemModel>();

  readonly cart = inject(CartService);
}