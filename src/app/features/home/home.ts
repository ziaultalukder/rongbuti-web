import { Component, inject } from '@angular/core';
import { HomeProductService } from '../../core/services/home-product.service';
import { ProductCard } from '../../shared/components/product-card/product-card';
import { LoadingSkeleton } from '../../shared/components/loading-skeleton/loading-skeleton';
import { CollectionState } from '../../shared/components/collection-state/collection-state';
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
    ProductCard,
    HeroSlider,
    PromotionalBanner,
    CategoryShowcase,
    ShoppingBenefits,
    Newsletter,
    LoadingSkeleton,
    CollectionState
  ],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home {

  readonly heroBanners = HERO_BANNERS;

  readonly promotionalBanners = PROMOTIONAL_BANNERS;

  readonly catalog = inject(HomeProductService);
  readonly products = this.catalog.products;

  constructor() {
    this.catalog.load();
  }
}
