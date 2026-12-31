import {
  Component,
  afterNextRender,
  computed,
  inject,
  signal
} from '@angular/core';

import {
  ActivatedRoute,
  Router,
  RouterLink,
  ParamMap
} from '@angular/router';

import {
  toSignal
} from '@angular/core/rxjs-interop';

import {
  ProductService
} from '../../../../core/services/product.service';

import {
  CategoryService
} from '../../../../core/services/category.service';

import {
  ProductFilters,
  ProductSort,
  ActiveProductFilter,
  DEFAULT_PRODUCT_FILTERS
} from '../../../../core/models/product-filter.model';

import {
  ProductCard
} from '../../../../shared/components/product-card/product-card';

import { CategoryStrip } from '../../components/category-strip/category-strip';

import {
  ProductFilter
} from '../../components/product-filter/product-filter';

import {
  Icon
} from '../../../../shared/components/icon/icon';
import { LoadingSkeleton } from '../../../../shared/components/loading-skeleton/loading-skeleton';
import { CollectionState } from '../../../../shared/components/collection-state/collection-state';
import { categoryKey, findCategoryPath, flattenCategoryTree, selectCategoryProducts } from '../../../../core/utils/category-tree';

import {
  CATEGORY_BANNERS,
  DEFAULT_CATEGORY_BANNER
} from '../../data/category-banners';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    RouterLink,
    ProductCard,
    ProductFilter,
    CategoryStrip,
    Icon,
    LoadingSkeleton,
    CollectionState
  ],
  templateUrl: './product-list.html',
  styleUrl: './product-list.scss'
})
export class ProductList {

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly productService =
    inject(ProductService);

  private readonly categoryService =
    inject(CategoryService);

  private readonly params = toSignal(
    this.route.paramMap,
    {
      initialValue: this.route.snapshot.paramMap
    }
  );

  private readonly routeData = toSignal(
    this.route.data,
    {
      initialValue: this.route.snapshot.data
    }
  );

  private readonly queryParams = toSignal(
    this.route.queryParamMap,
    {
      initialValue:
        this.route.snapshot.queryParamMap
    }
  );

  readonly filterOpen = signal(false);

  private readonly collectionSortOptions: readonly {
    value: ProductSort;
    label: string;
  }[] = [

      {
        value: 'latest',
        label: 'Latest Products'
      },
      {
        value: 'price-asc',
        label: 'Price: Low to High'
      },
      {
        value: 'price-desc',
        label: 'Price: High to Low'
      },
      {
        value: 'name-asc',
        label: 'Name: A to Z'
      },
      {
        value: 'name-desc',
        label: 'Name: Z to A'
      },
      {
        value: 'discount',
        label: 'Highest Discount'
      }

    ];

  readonly categorySlug = computed<string>(() =>
    this.params().get('slug') ??
    this.routeData()['categorySlug'] ??
    ''
  );

  readonly mode = computed<string>(() =>
    this.routeData()['mode'] ?? 'all'
  );

  readonly isSearch = computed(() => this.mode() === 'search');

  readonly isTrending = computed(() => this.mode() === 'trending');

  readonly usesCollectionCategoryFilter = computed(() => this.isSearch() || this.isTrending());

  readonly usesPagination = computed(() =>
    this.usesCollectionCategoryFilter() || !!this.categorySlug()
  );

  readonly categoryPath = computed(() =>
    this.categorySlug()
      ? findCategoryPath(this.categoryService.categories(), this.categorySlug()) : []
  );

  readonly selectedCategory = computed(() => {
    const path = this.categoryPath();
    return path[path.length - 1];
  });

  readonly childCategories = computed(() =>
    (this.selectedCategory()?.children ?? []).map(category => ({
      category,
      count: this.productService.getByCategory(category.slug, category).length
    }))
  );

  constructor() {
    afterNextRender(() => {
      if (this.categorySlug()) this.categoryService.loadCategories();
    });
  }

  readonly searchQuery = computed(() =>
    (this.queryParams().get('q') ?? '').trim()
  );

  readonly sortOptions = computed(() => this.isSearch()
    ? [{ value: 'relevance' as const, label: 'Best Match' }, ...this.collectionSortOptions]
    : this.collectionSortOptions);

  private readonly defaultSort = computed<ProductSort>(() =>
    this.isSearch() ? 'relevance' : 'latest'
  );

  readonly searchCategories = computed(() => {
    if (!this.usesCollectionCategoryFilter()) return [];
    const products = this.baseProducts();
    const byKey = new Map<string, string>();
    for (const slug of products.flatMap(product => product.categorySlugs ?? [])) {
      byKey.set(categoryKey(slug), slug);
    }
    // Include categories that match numeric categoryId as well as slug-based
    // demo products, including their parent collections.
    for (const { category } of flattenCategoryTree(this.categoryService.categories())) {
      const key = categoryKey(category.slug);
      if (!byKey.has(key) && selectCategoryProducts(products, category.slug, category).length) {
        byKey.set(key, category.slug);
      }
    }
    return [...byKey.values()].sort((a, b) => a.localeCompare(b));
  });

  readonly searchCategory = computed(() => {
    const slug = this.queryParams().get('category') ?? '';
    return this.usesCollectionCategoryFilter()
      ? this.searchCategories().find(value => categoryKey(value) === categoryKey(slug)) ?? ''
      : '';
  });

  categoryLabel(slug: string): string {
    const category = this.categoryService.findBySlug(slug);
    return category?.displayName ?? category?.name ??
      slug.split('-').map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
  }

  changeCategory(event: Event): void {
    const slug = (event.target as HTMLSelectElement).value;
    this.setCategory(slug);
  }

  private setCategory(slug: string): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { category: slug || null, page: null },
      queryParamsHandling: 'merge'
    });
  }

  readonly categoryBanner = computed(() => {

    const keys = [
      categoryKey(this.categorySlug()),
      ...[...this.categoryPath()].reverse().map(category => categoryKey(category.slug)),
      this.mode()
    ];
    for (const key of keys) {
      const banner = CATEGORY_BANNERS[key];
      if (key && banner) return banner;
    }
    return DEFAULT_CATEGORY_BANNER;
  });

  retryCategories(): void {
    this.categoryService.loadCategories();
  }

  onBannerImageError(event: Event): void {

    const image = event.target as HTMLImageElement;

    image.hidden = true;

  }

  readonly pageTitle = computed(() => {

    this.categoryService.categories();

    const slug = this.categorySlug();

    if (slug) {

      const category = this.selectedCategory();

      return category?.displayName ?? category?.name ??
        slug
          .split('-')
          .map(word =>
            word.charAt(0).toUpperCase() +
            word.slice(1)
          )
          .join(' ');
    }

    return this.routeData()['title'] ??
      'All Products';
  });

  /* Products before applying filters */

  readonly baseProducts = computed(() => {

    const slug = this.categorySlug();

    if (slug) {
      return this.productService
        .getByCategory(slug, this.selectedCategory());
    }

    switch (this.mode()) {

      case 'search':
        return this.productService.search(this.searchQuery());

      case 'new-arrivals':
        return this.productService
          .getNewArrivals();

      case 'trending':
        return this.productService.getTrending();

      case 'offers':
        return this.productService
          .getOffers();

      default:
        return this.productService
          .getAll();
    }
  });

  readonly categoryPending = computed(() =>
    !!this.categorySlug() && !this.baseProducts().length &&
    !this.categoryService.loaded() && !this.categoryService.error()
  );

  readonly categoryLoadError = computed(() =>
    !!this.categorySlug() && !this.baseProducts().length && !!this.categoryService.error()
  );

  private readonly categoryFilteredProducts = computed(() => {
    const slug = this.searchCategory();
    if (!slug) return this.baseProducts();
    const path = findCategoryPath(this.categoryService.categories(), slug);
    return selectCategoryProducts(this.baseProducts(), slug, path[path.length - 1]);
  });

  /* Available filters for current collection */

  readonly filterOptions = computed(() =>
    this.productService.getFilterOptions(
      this.categoryFilteredProducts()
    )
  );

  /* URL-based filter state */

  readonly filters = computed<ProductFilters>(() =>
    this.parseFilters(this.queryParams())
  );

  /* Final filtered products */

  readonly products = computed(() =>
    this.productService.applyFilters(
      this.categoryFilteredProducts(),
      this.filters()
    )
  );

  readonly productCount = computed(() =>
    this.products().length
  );

  readonly pageSize = 12;
  readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.productCount() / this.pageSize))
  );
  readonly currentPage = computed(() => {
    const page = Number(this.queryParams().get('page') ?? '1');
    return Number.isSafeInteger(page) && page >= 1
      ? Math.min(page, this.pageCount()) : 1;
  });
  readonly visibleProducts = computed(() => {
    if (!this.usesPagination()) return this.products();
    const offset = (this.currentPage() - 1) * this.pageSize;
    return this.products().slice(offset, offset + this.pageSize);
  });

  changePage(page: number): void {
    if (!this.usesPagination() || !Number.isSafeInteger(page) || page < 1 || page > this.pageCount()) return;
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { page: page === 1 ? null : page },
      queryParamsHandling: 'merge'
    });
  }

  /* Active filter tags */

  readonly activeFilters =
    computed<readonly ActiveProductFilter[]>(() => {

      const filters = this.filters();

      const tags: ActiveProductFilter[] = [];
      if (this.searchCategory()) {
        tags.push({ key: 'category', label: this.categoryLabel(this.searchCategory()) });
      }

      if (filters.minPrice !== null) {

        tags.push({
          key: 'minPrice',
          label: `Min: ৳${filters.minPrice}`
        });
      }

      if (filters.maxPrice !== null) {

        tags.push({
          key: 'maxPrice',
          label: `Max: ৳${filters.maxPrice}`
        });
      }

      for (const size of filters.sizes) {

        tags.push({
          key: `size:${size}`,
          label: `Size: ${size}`
        });
      }

      for (const color of filters.colors) {

        tags.push({
          key: `color:${color}`,
          label: color
        });
      }

      for (const brand of filters.brands) {

        tags.push({
          key: `brand:${brand}`,
          label: brand
        });
      }

      if (filters.inStock) {

        tags.push({
          key: 'inStock',
          label: 'In Stock Only'
        });
      }

      return tags;
    });

  toggleFilters(): void {

    this.filterOpen.update(value => !value);
  }

  closeFilters(): void {
    this.filterOpen.set(false);
  }

  updateFilters(
    changes: Partial<ProductFilters>,
    clearCategory = false
  ): void {

    const next: ProductFilters = {
      ...this.filters(),
      ...changes
    };

    void this.router.navigate([], {

      relativeTo: this.route,

      queryParams: {

        minPrice: next.minPrice,

        maxPrice: next.maxPrice,

        size: next.sizes.length
          ? next.sizes.join(',')
          : null,

        color: next.colors.length
          ? next.colors.join(',')
          : null,

        brand: next.brands.length
          ? next.brands.join(',')
          : null,

        inStock: next.inStock
          ? '1'
          : null,

        sort: next.sort !== this.defaultSort()
          ? next.sort
          : null,

        page: null,
        ...(clearCategory ? { category: null } : {})
      },

      queryParamsHandling: 'merge'

    });
  }

  changeSort(event: Event): void {

    const target =
      event.target as HTMLSelectElement;

    const sort = target.value;

    if (this.isValidSort(sort)) {

      this.updateFilters({
        sort
      });
    }
  }

  resetFilters(): void {

    this.updateFilters(
      { ...DEFAULT_PRODUCT_FILTERS, sort: this.defaultSort() },
      this.usesCollectionCategoryFilter()
    );
  }

  removeFilter(key: string): void {

    const filters = this.filters();

    if (key === 'category') {
      this.setCategory('');
      return;
    }

    if (key === 'minPrice') {

      this.updateFilters({
        minPrice: null
      });

      return;
    }

    if (key === 'maxPrice') {

      this.updateFilters({
        maxPrice: null
      });

      return;
    }

    if (key === 'inStock') {

      this.updateFilters({
        inStock: false
      });

      return;
    }

    if (key.startsWith('size:')) {

      this.updateFilters({
        sizes: filters.sizes.filter(
          item => item !== key.slice(5)
        )
      });

      return;
    }

    if (key.startsWith('color:')) {

      this.updateFilters({
        colors: filters.colors.filter(
          item => item !== key.slice(6)
        )
      });

      return;
    }

    if (key.startsWith('brand:')) {

      this.updateFilters({
        brands: filters.brands.filter(
          item => item !== key.slice(6)
        )
      });
    }
  }

  private parseFilters(
    params: ParamMap
  ): ProductFilters {

    let minPrice = this.parsePrice(
      params.get('minPrice')
    );

    let maxPrice = this.parsePrice(
      params.get('maxPrice')
    );

    if (
      minPrice !== null &&
      maxPrice !== null &&
      minPrice > maxPrice
    ) {

      [minPrice, maxPrice] =
        [maxPrice, minPrice];
    }

    const sort = params.get('sort');

    const options = this.filterOptions();

    return {

      minPrice,
      maxPrice,

      sizes: this.parseList(
        params.get('size'),
        options.sizes
      ),

      colors: this.parseList(
        params.get('color'),
        options.colors
      ),

      brands: this.parseList(
        params.get('brand'),
        options.brands
      ),

      inStock:
        params.get('inStock') === '1',

      sort: this.isValidSort(sort)
        ? sort
        : this.defaultSort()
    };
  }

  private parsePrice(
    value: string | null
  ): number | null {

    if (
      value === null ||
      value.trim() === ''
    ) {
      return null;
    }

    const price = Number(value);

    return Number.isFinite(price) &&
      price >= 0
      ? price
      : null;
  }

  private parseList(
    value: string | null,
    allowed: readonly string[]
  ): readonly string[] {

    if (!value) {
      return [];
    }

    return [
      ...new Set(
        value
          .split(',')
          .map(item => item.trim())
          .filter(item =>
            allowed.includes(item)
          )
      )
    ];
  }

  private isValidSort(
    value: string | null
  ): value is ProductSort {

    return this.sortOptions().some(
      option => option.value === value
    );
  }
}