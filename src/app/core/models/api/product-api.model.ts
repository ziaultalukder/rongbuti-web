// DTOs matching the storefront API samples supplied by the backend owner.
// No purchasePrice or reviews are consumed by the storefront.
export interface ProductListApi {
  readonly id: number;
  readonly name: string;
  readonly seoName: string;
  readonly categoryId: number;
  readonly categoryName: string | null;
  readonly maxPrice: number;
  readonly thumbnailImage: string | null;
  readonly totalQty: number;
  readonly totalItems: number;
  readonly brandName?: string | null;
  readonly isActive?: 'Y' | 'N';
  readonly isDeleted?: 'Y' | 'N';
}

export interface ProductImageApi {
  readonly id: number;
  readonly image: string | null;
  readonly productDetailsId: number;
  readonly isActive?: 'Y' | 'N';
}

export interface ProductVariantApi {
  readonly id: number;
  readonly sizeId: number;
  readonly size: string;
  readonly productDetailsId: number;
  readonly color?: string | null;
  readonly quantity: number;
  readonly sku: string;
  readonly regularPrice: number;
  readonly discountPrice: number | null;
  readonly discountStartDate: string | null;
  readonly discountEndDate: string | null;
  readonly isActive?: 'Y' | 'N';
  readonly styleNo?: string | null;
}

export interface ProductColorApi {
  readonly id: number;
  readonly productId: number;
  readonly colorId: number;
  readonly name: string;
  readonly code: string;
  readonly isActive?: 'Y' | 'N';
  readonly productImages: readonly ProductImageApi[];
  readonly productVariants: readonly ProductVariantApi[];
}

// Related products may omit totalItems and may have a null category.
export type RelatedProductApi = Omit<ProductListApi, 'totalItems'> & {
  readonly totalItems?: number;
};

export interface ProductDetailsApi extends Omit<ProductListApi, 'totalQty' | 'totalItems'> {
  readonly shortDescription: string | null;
  readonly longDescription: string | null;
  readonly styleNo: string | null;
  readonly videoUrl?: string | null;
  readonly tags?: string | null;
  readonly brandId?: number;
  readonly productDetails: readonly ProductColorApi[];
  readonly relatedProducts: readonly RelatedProductApi[];
}
