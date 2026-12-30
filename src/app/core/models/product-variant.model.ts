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

// Shared by the product page and cart so both use the same selling-price rule.
// Date-only/offset-free API timestamps follow the existing Date.parse behavior.
// Prefer explicit timezone offsets in the production API.
export function getVariantSellingPrice(
    variant: ProductSizeVariant,
    now = Date.now()
): number {
    const discount = variant.discountPrice;
    if (
        discount == null ||
        !Number.isFinite(discount) ||
        discount <= 0 ||
        discount >= variant.regularPrice
    ) {
        return variant.regularPrice;
    }

    const start = variant.discountStartDate
        ? Date.parse(variant.discountStartDate)
        : -Infinity;
    const end = variant.discountEndDate
        ? Date.parse(variant.discountEndDate)
        : Infinity;

    return now >= start && now <= end
        ? discount
        : variant.regularPrice;
}
