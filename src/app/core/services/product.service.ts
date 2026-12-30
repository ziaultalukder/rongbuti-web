import { Injectable, signal } from '@angular/core';
import { Product } from '../models/product.model';
import { ProductFilters, ProductFilterOptions } from '../models/product-filter.model';
import { DEMO_PRODUCTS } from '../../features/products/data/demo-products';

@Injectable({
    providedIn: 'root'
})
export class ProductService {

    private readonly productState = signal<readonly Product[]>(DEMO_PRODUCTS);
    readonly products = this.productState.asReadonly();

    getAll(): readonly Product[] {
        return this.products();
    }
    getByCategory(
        slug: string
    ): readonly Product[] {

        return this.products().filter(product =>
            product.categorySlugs?.includes(slug)
        );
    }
    getBySlug(
        slug: string
    ): Product | undefined {

        return this.products().find(product =>
            product.slug === slug
        );
    }
    getNewArrivals(): readonly Product[] {

        return this.products().filter(product =>
            product.isNew
        );
    }
    getOffers(): readonly Product[] {

        return this.products().filter(product =>
            product.originalPrice !== undefined &&
            product.originalPrice > product.price
        );
    }
    search(query: string): readonly Product[] {

        const keyword = query.trim().toLowerCase();

        if (!keyword) {
            return [];
        }

        return this.products().filter(product =>
            [
                product.name,
                product.brand ?? '',
                product.description ?? '',
                ...(product.categorySlugs ?? [])
            ].some(value =>
                value.toLowerCase().includes(keyword)
            )
        );
    }
    getFilterOptions(products: readonly Product[]): ProductFilterOptions {

        const unique = (values: string[]) =>
            [...new Set(values)].sort((a, b) =>
                a.localeCompare(b, 'en', {
                    numeric: true
                })
            );

        return {
            sizes: this.sortSizes(
                unique(
                    products.flatMap(product =>
                        product.sizes ?? []
                    )
                )
            ),

            colors: unique(
                products.flatMap(product =>
                    product.colors ?? []
                )
            ),

            brands: unique(
                products
                    .map(product => product.brand ?? '')
                    .filter(Boolean)
            ),

        };
    }
    applyFilters(
        products: readonly Product[],
        filters: ProductFilters
    ): readonly Product[] {

        const filtered = products.filter(product => {

            if (
                filters.minPrice !== null &&
                product.price < filters.minPrice
            ) {
                return false;
            }

            if (
                filters.maxPrice !== null &&
                product.price > filters.maxPrice
            ) {
                return false;
            }

            if (
                filters.inStock &&
                product.stock <= 0
            ) {
                return false;
            }

            if (
                filters.sizes.length &&
                !filters.sizes.some(size =>
                    product.sizes?.includes(size)
                )
            ) {
                return false;
            }

            if (
                filters.colors.length &&
                !filters.colors.some(color =>
                    product.colors?.includes(color)
                )
            ) {
                return false;
            }

            if (
                filters.brands.length &&
                !filters.brands.includes(
                    product.brand ?? ''
                )
            ) {
                return false;
            }

            return true;
        });

        return this.sortProducts(
            filtered,
            filters.sort
        );
    }
    private sortProducts(
        products: readonly Product[],
        sort: ProductFilters['sort']
    ): readonly Product[] {

        const result = [...products];

        switch (sort) {

            case 'price-asc':
                return result.sort(
                    (a, b) => a.price - b.price
                );

            case 'price-desc':
                return result.sort(
                    (a, b) => b.price - a.price
                );

            case 'name-asc':
                return result.sort(
                    (a, b) =>
                        a.name.localeCompare(b.name, 'en')
                );

            case 'name-desc':
                return result.sort(
                    (a, b) =>
                        b.name.localeCompare(a.name, 'en')
                );

            case 'discount':
                return result.sort(
                    (a, b) =>
                        this.getDiscount(b) -
                        this.getDiscount(a)
                );

            default:
                return result.sort(
                    (a, b) =>
                        (Date.parse(b.createdAt ?? '') || 0) -
                        (Date.parse(a.createdAt ?? '') || 0)
                );
        }
    }
    private getDiscount(
        product: Product
    ): number {

        const originalPrice =
            product.originalPrice;

        if (
            !originalPrice ||
            originalPrice <= product.price
        ) {
            return 0;
        }

        return (
            (originalPrice - product.price) /
            originalPrice
        ) * 100;
    }
    private sortSizes(sizes: readonly string[]): string[] {

        const order = [
            'XXS',
            'XS',
            'S',
            'M',
            'L',
            'XL',
            'XXL',
            'XXXL',
            '4XL',
            '5XL'
        ];

        const rank = (size: string): number => {

            const index = order.indexOf(
                size.toUpperCase()
            );

            return index === -1
                ? Number.MAX_SAFE_INTEGER
                : index;
        };

        return [...sizes].sort((a, b) =>

            rank(a) - rank(b) ||

            a.localeCompare(b, 'en', {
                numeric: true
            })

        );
    }
    getRelatedProducts(product: Product, limit = 4): readonly Product[] {

        const categories = product.categorySlugs ?? [];

        if (!categories.length) {
            return [];
        }

        return this.products()

            .filter(item =>
                item.id !== product.id
            )

            .map(item => ({

                product: item,

                score: (item.categorySlugs ?? [])
                    .filter(slug =>
                        categories.includes(slug)
                    ).length

            }))

            .filter(item => item.score > 0)

            .sort((a, b) =>
                b.score - a.score
            )

            .slice(0, limit)

            .map(item => item.product);
    }
}