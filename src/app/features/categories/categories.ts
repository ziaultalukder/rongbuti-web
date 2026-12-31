import { Component, afterNextRender, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Category } from '../../core/models/category.model';
import { CategoryService } from '../../core/services/category.service';
import { ProductService } from '../../core/services/product.service';
import { categoryKey, flattenCategoryTree, selectCategoryProducts } from '../../core/utils/category-tree';
import { Icon } from '../../shared/components/icon/icon';
import { CollectionState } from '../../shared/components/collection-state/collection-state';
import type { IconName } from '../../shared/components/icon/icon';

const CATEGORY_ICONS: Readonly<Record<string, IconName>> = {
  fashion: 'shirt', men: 'shirt', women: 'shirt', kids: 'shirt',
  'winter-collection': 'shirt', footwear: 'footwear', accessories: 'watch',
  beauty: 'beauty', 'home-living': 'home', electronics: 'laptop',
  phones: 'smartphone', mobile: 'smartphone', sports: 'dumbbell'
};

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [RouterLink, Icon, CollectionState],
  templateUrl: './categories.html',
  styleUrl: './categories.scss'
})
export class Categories {
  readonly categoryService = inject(CategoryService);
  private readonly catalog = inject(ProductService);
  readonly search = signal('');
  private readonly failedImages = signal<readonly string[]>([]);
  readonly skeletonItems = [1, 2, 3, 4, 5, 6];

  readonly groups = computed(() => {
    const products = this.catalog.products();
    const query = categoryKey(this.search());
    return this.categoryService.categories().map(category => {
      const descendants = flattenCategoryTree(category.children ?? [], 1);
      const categoryMatches = (item: Category) =>
        categoryKey(item.name).includes(query) ||
        categoryKey(item.displayName ?? '').includes(query) ||
        categoryKey(item.slug).includes(query);
      return {
        category,
        matches: !query || categoryMatches(category) || descendants.some(entry => categoryMatches(entry.category)),
        productCount: selectCategoryProducts(products, category.slug, category).length,
        descendants: descendants.map(entry => ({
          ...entry,
          productCount: selectCategoryProducts(products, entry.category.slug, entry.category).length
        }))
      };
    }).filter(group => group.matches);
  });

  constructor() {
    afterNextRender(() => this.categoryService.loadCategories());
  }

  getIcon(category: Category): IconName {
    return CATEGORY_ICONS[categoryKey(category.slug)] ?? 'bag';
  }

  imageAvailable(image: string): boolean {
    return !!image && !this.failedImages().includes(image);
  }

  markImageFailed(image: string): void {
    this.failedImages.update(images => images.includes(image) ? images : [...images, image]);
  }
}
