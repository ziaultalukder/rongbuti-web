import {
  Component,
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

import {
  ProductFilter
} from '../../components/product-filter/product-filter';

import {
  Icon
} from '../../../../shared/components/icon/icon';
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
    Icon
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

  readonly sortOptions: readonly {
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

  readonly categoryBanner = computed(() => {

    const slug = this.categorySlug();

    const key = slug || this.mode();

    return CATEGORY_BANNERS[key]
      ?? DEFAULT_CATEGORY_BANNER;

  });

  onBannerImageError(event: Event): void {

    const image = event.target as HTMLImageElement;

    image.hidden = true;

  }

  readonly pageTitle = computed(() => {

    this.categoryService.categories();

    const slug = this.categorySlug();

    if (slug) {

      const category =
        this.categoryService.findBySlug(slug);

      return category?.name ??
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
        .getByCategory(slug);
    }

    switch (this.mode()) {

      case 'new-arrivals':
        return this.productService
          .getNewArrivals();

      case 'offers':
        return this.productService
          .getOffers();

      default:
        return this.productService
          .getAll();
    }
  });

  /* Available filters for current collection */

  readonly filterOptions = computed(() =>
    this.productService.getFilterOptions(
      this.baseProducts()
    )
  );

  /* URL-based filter state */

  readonly filters = computed<ProductFilters>(() =>
    this.parseFilters(this.queryParams())
  );

  /* Final filtered products */

  readonly products = computed(() =>
    this.productService.applyFilters(
      this.baseProducts(),
      this.filters()
    )
  );

  readonly productCount = computed(() =>
    this.products().length
  );

  /* Active filter tags */

  readonly activeFilters =
    computed<readonly ActiveProductFilter[]>(() => {

      const filters = this.filters();

      const tags: ActiveProductFilter[] = [];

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

  updateFilters(
    changes: Partial<ProductFilters>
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

        sort: next.sort !== 'latest'
          ? next.sort
          : null,

        page: null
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
      DEFAULT_PRODUCT_FILTERS
    );
  }

  removeFilter(key: string): void {

    const filters = this.filters();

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
        : 'latest'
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

    return this.sortOptions.some(
      option => option.value === value
    );
  }
}