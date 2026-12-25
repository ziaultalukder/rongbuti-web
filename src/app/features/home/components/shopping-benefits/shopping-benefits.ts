import { Component } from '@angular/core';

import {
  Icon,
  IconName
} from '../../../../shared/components/icon/icon';

interface ShoppingBenefit {
  readonly id: number;
  readonly icon: IconName;
  readonly title: string;
  readonly description: string;
}

@Component({
  selector: 'app-shopping-benefits',
  standalone: true,
  imports: [Icon],
  templateUrl: './shopping-benefits.html',
  styleUrl: './shopping-benefits.scss'
})
export class ShoppingBenefits {

  readonly benefits: readonly ShoppingBenefit[] = [
    {
      id: 1,
      icon: 'truck',
      title: 'Fast Delivery',
      description: 'Delivered to your doorstep'
    },
    {
      id: 2,
      icon: 'shield-check',
      title: 'Secure Payment',
      description: 'Shop with confidence'
    },
    {
      id: 3,
      icon: 'refresh',
      title: 'Easy Returns',
      description: 'Customer-friendly returns'
    },
    {
      id: 4,
      icon: 'headphones',
      title: 'Customer Support',
      description: "We're here to help"
    }
  ];

}