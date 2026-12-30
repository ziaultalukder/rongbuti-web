export interface ProductVariantImage {

    readonly id: number;

    readonly image: string;

    readonly productDetailsId: number;

}

export interface ProductSizeVariant {

    readonly id: number;

    readonly sizeId: number;

    readonly size: string;

    readonly productDetailsId: number;

    readonly quantity: number;

    readonly sku: string;

    readonly regularPrice: number;

    readonly discountPrice: number | null;

    readonly discountStartDate: string | null;

    readonly discountEndDate: string | null;

}

export interface ProductColorVariant {

    readonly id: number;

    readonly productId: number;

    readonly colorId: number;

    readonly name: string;

    readonly code: string;

    readonly productImages: readonly ProductVariantImage[];

    readonly productVariants: readonly ProductSizeVariant[];

}