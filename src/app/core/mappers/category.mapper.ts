import { CategoryApi } from '../models/api/category-api.model';
import { Category } from '../models/category.model';

export function mapCategory(
  item: CategoryApi
): Category {

  const children = [
    ...(item.firstChildren ?? []),
    ...(item.secondChildren ?? []),
    ...(item.thirdChild ?? [])
  ];

  return {

    id: item.categoryId,

    name: item.categoryName.trim(),

    slug: item.url.trim(),

    children: children.map(mapCategory)

  };
}

export function mapCategories(
  items: readonly CategoryApi[]
): readonly Category[] {

  return items.map(mapCategory);

}