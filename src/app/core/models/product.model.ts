import type { ProductColorVariant } from './product-variant.model';

export interface Product {
  readonly id: number;
  readonly name: string;
  readonly slug: string;
  readonly price: number;
  readonly image: string;
  readonly stock: number;

  readonly originalPrice?: number;
  readonly description?: string;
  readonly categoryId?: number;
  readonly categoryName?: string;

  readonly categorySlugs?: readonly string[];
  readonly brand?: string;
  readonly images?: readonly string[];
  readonly sizes?: readonly string[];
  readonly colors?: readonly string[];

  readonly isNew?: boolean;
  readonly isFeatured?: boolean;
  readonly isTrending?: boolean;
  readonly createdAt?: string;

  readonly sku?: string;
  readonly material?: string;
  readonly careInstructions?: string;

  readonly specifications?: readonly {
    readonly label: string;
    readonly value: string;
  }[];

  readonly sizeGuide?: readonly {
    readonly size: string;
    readonly chest?: string;
    readonly length?: string;
  }[];

  readonly styleNo?: string;

  readonly productDetails?: readonly ProductColorVariant[];
}

export interface ProductVariant {
  readonly size?: string;
  readonly color?: string;
  readonly productDetailsId?: number;
  readonly productVariantId?: number;
  readonly sku?: string;
}