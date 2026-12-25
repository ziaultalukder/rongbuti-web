import {
  Component,
  afterNextRender,
  inject,
  computed
} from '@angular/core';

import { RouterLink } from '@angular/router';

import {
  CategoryService
} from '../../../../core/services/category.service';

import {
  Category
} from '../../../../core/models/category.model';

import {
  Icon,
  IconName
} from '../../../../shared/components/icon/icon';

@Component({
  selector: 'app-category-showcase',
  standalone: true,
  imports: [
    RouterLink,
    Icon
  ],
  templateUrl: './category-showcase.html',
  styleUrl: './category-showcase.scss'
})
export class CategoryShowcase {

  readonly categoryService =
    inject(CategoryService);

  readonly categories =
    this.categoryService.categories;

  readonly loading =
    this.categoryService.loading;

  readonly error =
    this.categoryService.error;

  readonly visibleCategories = computed(() =>
    this.categories().slice(0, 8)
  );

  readonly skeletonItems = [
    1, 2, 3, 4, 5, 6, 7, 8
  ];

  private readonly categoryIcons:
    Record<string, IconName> = {

      fashion: 'shirt',
      footwear: 'footwear',
      accessories: 'watch',
      beauty: 'beauty',
      'home-living': 'home',
      electronics: 'laptop',
      phones: 'smartphone',
      sports: 'dumbbell'

    };

  private readonly categoryLabels:
    Record<string, string> = {

      fashion: 'Fashion',
      footwear: 'Footwear',
      accessories: 'Accessories',
      beauty: 'Beauty',
      'home-living': 'Home & Living',
      electronics: 'Electronics',
      phones: 'Phones',
      sports: 'Sports'

    };

  constructor() {

    afterNextRender(() => {

      this.categoryService.loadCategories();

    });
  }

  getIcon(category: Category): IconName {

    return this.categoryIcons[category.slug]
      ?? 'bag';
  }

  getDisplayName(category: Category): string {

    return category.displayName
      ?? this.categoryLabels[category.slug]
      ?? category.name;
  }

  retry(): void {

    this.categoryService.loadCategories();
  }
}