import type { Category } from '../models/category.model';
import type { Product } from '../models/product.model';

export interface CategoryEntry {
  readonly category: Category;
  readonly depth: number;
}

/** The API's slug case may differ from the existing demo catalog. */
export function categoryKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, '-');
}

export function flattenCategoryTree(
  categories: readonly Category[],
  depth = 0
): readonly CategoryEntry[] {
  return categories.flatMap(category => [
    { category, depth },
    ...flattenCategoryTree(category.children ?? [], depth + 1)
  ]);
}

export function findCategoryPath(
  categories: readonly Category[],
  slug: string,
  parents: readonly Category[] = []
): readonly Category[] {
  const key = categoryKey(slug);
  for (const category of categories) {
    const path = [...parents, category];
    if (categoryKey(category.slug) === key) return path;
    const descendant = findCategoryPath(category.children ?? [], slug, path);
    if (descendant.length) return descendant;
  }
  return [];
}

export function selectCategoryProducts(
  products: readonly Product[],
  slug: string,
  category?: Category
): readonly Product[] {
  // Before categories have loaded on the client, the existing catalog's
  // categorySlugs still work during SSR. When the tree arrives, match
  // category IDs and all descendant slugs without duplicating products.
  const entries = category ? flattenCategoryTree([category]) : [];
  const slugs = new Set([categoryKey(slug), ...entries.map(entry => categoryKey(entry.category.slug))]);
  const ids = new Set(entries.map(entry => entry.category.id));
  if (!slug.trim()) return [];
  return products.filter(product =>
    (product.categoryId !== undefined && ids.has(product.categoryId)) ||
    (product.categorySlugs ?? []).some(value => slugs.has(categoryKey(value)))
  );
}
