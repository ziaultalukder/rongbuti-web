import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Product } from '../../core/models/product.model';
import { CartService } from '../../core/services/cart.service';
import { Icon } from '../../shared/components/icon/icon';
import { HeroSlider } from './components/hero-slider/hero-slider';
import {  PromotionalBanner } from './components/promotional-banner/promotional-banner';
import { HERO_BANNERS, PROMOTIONAL_BANNERS } from './data/home-banners';
import { CategoryShowcase } from './components/category-showcase/category-showcase';
import { ShoppingBenefits } from './components/shopping-benefits/shopping-benefits';
import { Newsletter } from './components/newsletter/newsletter';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CurrencyPipe,
    Icon,
    HeroSlider,
    PromotionalBanner,
    CategoryShowcase,
    ShoppingBenefits,
    Newsletter
  ],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home {

  readonly heroBanners = HERO_BANNERS;

  readonly promotionalBanners = PROMOTIONAL_BANNERS;

  readonly cart = inject(CartService);

  readonly message = signal('');

  readonly products: readonly Product[] = [
    {
      id: 1,
      name: 'Premium Cotton T-Shirt',
      slug: 'premium-cotton-t-shirt',
      price: 850,
      image: '',
      stock: 20
    },
    {
      id: 2,
      name: 'Classic Casual Shirt',
      slug: 'classic-casual-shirt',
      price: 1450,
      image: '',
      stock: 15
    },
    {
      id: 3,
      name: 'Premium Polo Shirt',
      slug: 'premium-polo-shirt',
      price: 1200,
      image: '',
      stock: 10
    },
    {
      id: 4,
      name: 'Comfort Fit Jeans',
      slug: 'comfort-fit-jeans',
      price: 1850,
      image: '',
      stock: 8
    }
  ];

  addToCart(product: Product): void {

    const added = this.cart.add(
      product,
      1,
      {
        size: 'L',
        color: 'Default'
      }
    );

    this.message.set(
      added
        ? `${product.name} added to cart.`
        : 'Maximum quantity or stock limit reached.'
    );
  }
}