import type { Product } from '../models/product.model';
import type { ProductColorVariant, ProductSizeVariant } from '../models/product-variant.model';
import { getVariantSellingPrice } from '../models/product-variant.model';
import { absoluteAssetUrl, absolutePageUrl, STORE_CURRENCY } from './seo.config';

export type JsonLd = Record<string, unknown>;

export function plainText(value: string | undefined): string {
    return (value ?? '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;/gi, ' ').replace(/\s+/g, ' ').trim();
}

export function metaDescription(value: string | undefined, fallback: string): string {
    const text = plainText(value) || fallback;
    if (text.length <= 160) return text;
    const shortened = text.slice(0, 157);
    const boundary = shortened.lastIndexOf(' ');
    return shortened.slice(0, boundary > 100 ? boundary : shortened.length) + '…';
}

export function productPath(product: Product): string | null {
    if (!product.slug?.trim() || product.slug !== product.slug.trim() ||
        /[\/\\?#;\u0000-\u001f\u007f]/.test(product.slug) || ['.', '..'].includes(product.slug)) return null;
    try { return '/product/' + encodeURIComponent(product.slug); } catch { return null; }
}

export interface VariantChoice {
    readonly color: ProductColorVariant;
    readonly variant: ProductSizeVariant;
}

function validPrice(price: number): boolean {
    return Number.isFinite(price) && price >= 0;
}

export function variantChoices(product: Product): readonly VariantChoice[] {
    const colors = product.productDetails ?? [];
    const all = colors.flatMap(color => color.productVariants.map(variant => ({ color, variant })));
    return all.filter(({ color, variant }) =>
        color.productId === product.id && color.name.trim().length > 0 &&
        Number.isSafeInteger(color.id) && color.id > 0 && variant.productDetailsId === color.id &&
        Number.isSafeInteger(variant.id) && variant.id > 0 && variant.size.trim().length > 0 &&
        Number.isSafeInteger(variant.quantity) && variant.quantity >= 0 &&
        validPrice(variant.regularPrice) && !!variant.sku.trim() &&
        // Only emit variants that the existing color + size selection can identify unambiguously.
        colors.filter(item => item.name === color.name).length === 1 &&
        all.filter(item => item.variant.id === variant.id).length === 1 &&
        all.filter(item => item.color.name === color.name && item.variant.size === variant.size).length === 1 &&
        all.filter(item => item.variant.sku === variant.sku).length === 1
    );
}

export function findVariantChoice(product: Product | undefined, value: string | null | undefined): VariantChoice | undefined {
    if (!product || !value || !/^[1-9]\d*$/.test(value)) return undefined;
    const id = Number(value);
    return Number.isSafeInteger(id) ? variantChoices(product).find(item => item.variant.id === id) : undefined;
}

export function productImageUrls(product: Product, origin: string | null, color?: ProductColorVariant): string[] {
    const preferred = color ?? product.productDetails?.find(item => item.productVariants.some(variant => variant.quantity > 0))
        ?? product.productDetails?.[0];
    const raw = [
        ...(preferred?.productImages ?? []).map(image => image.image),
        product.image, ...(product.images ?? []),
        ...(!color ? (product.productDetails ?? []).flatMap(item => item.productImages.map(image => image.image)) : [])
    ];
    return [...new Set(raw.map(image => absoluteAssetUrl(origin, image)).filter((image): image is string => !!image))].slice(0, 8);
}

function offer(url: string, price: number, quantity: number): JsonLd {
    return {
        '@type': 'Offer',
        url,
        priceCurrency: STORE_CURRENCY,
        price,
        availability: quantity > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
    };
}

/** Single-page variant group with distinct deep links that select exact SKU IDs. */
export function buildProductSchema(product: Product, origin: string | null, now = Date.now()): JsonLd | null {
    const path = productPath(product);
    const url = path ? absolutePageUrl(origin, path) : null;
    const name = plainText(product.name);
    if (!url || !name) return null;
    const description = plainText(product.description);
    const images = productImageUrls(product, origin);
    const common = {
        '@context': 'https://schema.org',
        name,
        url,
        ...(description ? { description } : {}),
        ...(images.length ? { image: images } : {}),
        ...(product.brand?.trim() ? { brand: { '@type': 'Brand', name: plainText(product.brand) } } : {}),
        ...(product.material?.trim() ? { material: plainText(product.material) } : {})
    };

    if (product.productDetails !== undefined) {
        const choices = variantChoices(product);
        if (!choices.length) return null;
        return {
            ...common,
            '@type': 'ProductGroup',
            '@id': url + '#product-group',
            productGroupID: product.styleNo?.trim() || product.sku?.trim() || String(product.id),
            variesBy: ['https://schema.org/color', 'https://schema.org/size'],
            hasVariant: choices.map(({ color, variant }) => {
                const variantUrl = url + '?variant=' + variant.id;
                const variantImages = productImageUrls(product, origin, color);
                return {
                    '@type': 'Product',
                    '@id': variantUrl + '#product',
                    name: [name, color.name, variant.size].join(' - '),
                    url: variantUrl,
                    sku: variant.sku,
                    color: color.name,
                    size: variant.size,
                    ...(variantImages.length ? { image: variantImages } : {}),
                    offers: offer(variantUrl, getVariantSellingPrice(variant, now), variant.quantity)
                };
            })
        };
    }

    if (!validPrice(product.price) || !Number.isSafeInteger(product.stock) || product.stock < 0) return null;
    return {
        ...common,
        '@type': 'Product',
        '@id': url + '#product',
        ...(product.sku?.trim() ? { sku: product.sku } : {}),
        offers: offer(url, product.price, product.stock)
    };
}

// Escape markup delimiters before inserting the script into the SSR head.
// A string in API data must never close the JSON-LD script.
export function serializeJsonLd(value: JsonLd | readonly JsonLd[]): string {
    return (JSON.stringify(value) ?? 'null')
        .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
        .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}
