export type ProductSort =
  | 'relevance'
  | 'latest'
  | 'price-asc'
  | 'price-desc'
  | 'name-asc'
  | 'name-desc'
  | 'discount';

export interface ProductFilters {
  readonly minPrice: number | null;
  readonly maxPrice: number | null;

  readonly sizes: readonly string[];
  readonly colors: readonly string[];
  readonly brands: readonly string[];

  readonly inStock: boolean;
  readonly sort: ProductSort;
}

export interface ProductFilterOptions {
  readonly sizes: readonly string[];
  readonly colors: readonly string[];
  readonly brands: readonly string[];
}

export interface ActiveProductFilter {
  readonly key: string;
  readonly label: string;
}

export const DEFAULT_PRODUCT_FILTERS: ProductFilters = {
  minPrice: null,
  maxPrice: null,
  sizes: [],
  colors: [],
  brands: [],
  inStock: false,
  sort: 'latest'
};