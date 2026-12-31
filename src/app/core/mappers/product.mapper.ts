import type { Product } from '../models/product.model';
import type { Category } from '../models/category.model';
import type { ProductColorVariant, ProductSizeVariant, ProductVariantImage } from '../models/product-variant.model';
import { getVariantSellingPrice } from '../models/product-variant.model';

/**
 * The backend can serve thumbnails and color galleries from separate directories.
 * Set both directories to their real HTTP(S) URLs when wiring the API.
 */
export interface ProductMappingOptions {
  readonly thumbnailBaseUrl: string;
  readonly variantImageBaseUrl: string;
  readonly categories?: readonly Category[];
  readonly now?: number;
}

export interface MappedProductPage {
  readonly products: readonly Product[];
  readonly totalItems: number;
  readonly rejectedRows: number;
}

export interface MappedProductDetails {
  readonly product: Product;
  readonly relatedProducts: readonly Product[];
  readonly videoUrl: string;
  readonly tags: readonly string[];
  readonly warnings: readonly string[];
}

type ApiRecord = Record<string, unknown>;

function record(value: unknown): ApiRecord | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as ApiRecord : null;
}
function str(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}
function positiveId(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}
function stock(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}
function amount(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}
function active(row: ApiRecord): boolean {
  return (row['isActive'] === undefined || row['isActive'] === 'Y')
    && (row['isDeleted'] === undefined || row['isDeleted'] === 'N');
}
function slug(value: unknown): string {
  const text = str(value);
  // Preserve backend casing. Do not fabricate a new route from the product name.
  return text && text !== '.' && text !== '..' && !/[\s\\/?#%\u0000-\u001f\u007f]/u.test(text) ? text : '';
}
function unique<T>(items: readonly T[]): T[] {
  return [...new Set(items)];
}
function categoryPath(categories: readonly Category[], id: number): readonly string[] {
  for (const category of categories) {
    if (category.id === id) return [category.slug];
    const path = categoryPath(category.children ?? [], id);
    if (path.length) return [category.slug, ...path];
  }
  return [];
}
function httpUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password
      ? url : null;
  } catch { return null; }
}

/** Accept server-supplied HTTP(S) URLs, root-relative paths and bare image names.
 * An invalid or local Windows filesystem path returns '' for the existing fallback.
 */
export function resolveProductImage(value: unknown, baseUrl: string): string {
  const image = str(value);
  if (!image || /[\\\u0000-\u001f\u007f]/u.test(image) || image.startsWith('//')) return '';
  if (/^[a-z][a-z\d+.-]*:/i.test(image)) return httpUrl(image)?.href ?? '';
  const base = httpUrl(baseUrl);
  if (!base || base.search || base.hash) return '';
  if (!base.pathname.endsWith('/')) base.pathname += '/';
  try {
    const url = new URL(image, base);
    return url.origin === base.origin && !url.username && !url.password
      ? url.href : '';
  } catch { return ''; }
}

/**
 * The home API can return a bare filename or a legacy ThumbnailImage path.
 * The confirmed image endpoint expects only the filename.
 * Already-absolute HTTP(S) image URLs are still supported.
 */
export function resolveProductThumbnail(value: unknown, baseUrl: string): string {
  const image = str(value);
  if (!image) return '';
  if (/^https?:\/\//i.test(image)) return resolveProductImage(image, baseUrl);

  const match = /^(?:\/?Images\/ThumbnailImage\/|\/?api\/product\/get-image\/)?([^/\\?#]+)$/i.exec(image);
  if (!match) return '';
  try {
    const file = decodeURIComponent(match[1]);
    if (!file || file === '.' || file === '..' || /[/\\?#:\u0000-\u001f\u007f]/u.test(file)) return '';
    return resolveProductImage(encodeURIComponent(file), baseUrl);
  } catch {
    return '';
  }
}

function basicProduct(row: ApiRecord, options: ProductMappingOptions, total: number): Product | null {
  const id = row['id'], name = str(row['name']), seoName = slug(row['seoName']);
  const categoryId = row['categoryId'], price = row['maxPrice'];
  if (!active(row) || !positiveId(id) || !name || !seoName ||
      !positiveId(categoryId) || !amount(price) || !stock(total)) return null;
  const categories = categoryPath(options.categories ?? [], categoryId);
  return {
    id, name, slug: seoName, categoryId, price,
    image: resolveProductThumbnail(row['thumbnailImage'], options.thumbnailBaseUrl),
    stock: total,
    categoryName: str(row['categoryName']) || undefined,
    categorySlugs: categories.length ? categories : undefined,
    brand: str(row['brandName']) || undefined,
    // List/related rows intentionally cannot be purchased directly. Exact
    // SKU and variant stock must be obtained from the details endpoint.
    productDetails: []
  };
}

/** API returns an array with the full filtered result count repeated per row. */
export function mapProductList(payload: unknown, options: ProductMappingOptions): MappedProductPage {
  if (!Array.isArray(payload)) throw new Error('Expected an array from Product List API.');
  let totalItems: number | undefined;
  const products: Product[] = [];
  const ids = new Set<number>();
  const slugs = new Set<string>();
  for (const value of payload) {
    const row = record(value);
    if (!row || !stock(row['totalItems'])) throw new Error('Missing or invalid totalItems in Product List API.');
    if (totalItems !== undefined && totalItems !== row['totalItems']) throw new Error('Inconsistent Product List totalItems.');
    totalItems = row['totalItems'];
    const quantity = row['totalQty'];
    if (!stock(quantity)) continue;
    const product = basicProduct(row, options, quantity);
    if (!product || ids.has(product.id) || slugs.has(product.slug)) continue;
    ids.add(product.id);
    slugs.add(product.slug);
    products.push(product);
  }
  if ((totalItems ?? 0) < payload.length) throw new Error('Product List totalItems is smaller than the returned page.');
  return { products, totalItems: totalItems ?? 0, rejectedRows: payload.length - products.length };
}

function mapImage(row: ApiRecord, parent: number, options: ProductMappingOptions): ProductVariantImage | null {
  const id = row['id'], image = resolveProductImage(row['image'], options.variantImageBaseUrl);
  return active(row) && positiveId(id) && row['productDetailsId'] === parent && image
    ? { id, image, productDetailsId: parent } : null;
}

function mapVariant(row: ApiRecord, parent: number): ProductSizeVariant | null {
  const id = row['id'], sizeId = row['sizeId'], size = str(row['size']);
  const quantity = row['quantity'], sku = str(row['sku']), regularPrice = row['regularPrice'];
  if (!active(row) || !positiveId(id) || !positiveId(sizeId) || !size ||
      row['productDetailsId'] !== parent || !stock(quantity) || !sku || !amount(regularPrice)) return null;
  const discountPrice = row['discountPrice'];
  return {
    id, sizeId, size, quantity, sku, regularPrice, productDetailsId: parent,
    discountPrice: amount(discountPrice) ? discountPrice : null,
    discountStartDate: str(row['discountStartDate']) || null,
    discountEndDate: str(row['discountEndDate']) || null
  };
}

function mapColor(row: ApiRecord, productId: number, options: ProductMappingOptions): ProductColorVariant | null {
  const id = row['id'], colorId = row['colorId'], name = str(row['name']);
  if (!active(row) || !positiveId(id) || !positiveId(colorId) ||
      row['productId'] !== productId || !name ||
      !Array.isArray(row['productImages']) || !Array.isArray(row['productVariants'])) return null;
  const images = row['productImages'].flatMap(value => {
    const image = record(value);
    const mapped = image ? mapImage(image, id, options) : null;
    return mapped ? [mapped] : [];
  });
  const variants = row['productVariants'].flatMap(value => {
    const variant = record(value);
    const mapped = variant ? mapVariant(variant, id) : null;
    return mapped ? [mapped] : [];
  });
  const code = str(row['code']);
  return {
    id, productId, colorId, name,
    code: /^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i.test(code) ? code : '',
    productImages: images,
    productVariants: variants
  };
}

/** Never infer SKU IDs, synthesize stock, or use purchasePrice for the storefront. */
export function mapProductDetails(payload: unknown, options: ProductMappingOptions): MappedProductDetails {
  const row = record(payload);
  if (!row) throw new Error('Expected an object from Product Details API.');
  const base = basicProduct(row, options, 0);
  if (!base || !Array.isArray(row['productDetails'])) throw new Error('Invalid or inactive product details.');
  const colors: ProductColorVariant[] = [];
  const warnings: string[] = [];
  for (const value of row['productDetails']) {
    const color = record(value);
    const mapped = color ? mapColor(color, base.id, options) : null;
    if (!mapped) continue;
    colors.push(mapped);
    if (mapped.productVariants.length !== (color!['productVariants'] as unknown[]).length)
      warnings.push('Inactive or invalid variant omitted from ' + mapped.name + '.');
  }
  // The existing selectors identify colors/sizes by name. Do not silently
  // choose the wrong stock/price when the backend returns ambiguous options.
  const allVariants = colors.flatMap(color => color.productVariants);
  if (unique(colors.map(color => color.id)).length !== colors.length ||
      unique(colors.map(color => color.name.toLowerCase())).length !== colors.length ||
      unique(allVariants.map(variant => variant.id)).length !== allVariants.length ||
      colors.some(color => unique(color.productVariants.map(v => v.size.toLowerCase())).length !== color.productVariants.length)) {
    throw new Error('Ambiguous color or size variants in Product Details API.');
  }
  const defaultColor = colors.find(color => color.productVariants.some(v => v.quantity > 0)) ?? colors[0];
  const defaultVariant = defaultColor?.productVariants.find(v => v.quantity > 0) ?? defaultColor?.productVariants[0];
  const price = defaultVariant ? getVariantSellingPrice(defaultVariant, options.now) : base.price;
  const gallery = unique(colors.flatMap(color => color.productImages.map(image => image.image)));
  const total = allVariants.reduce((sum, variant) => sum + variant.quantity, 0);
  if (!stock(total)) throw new Error('Invalid total variant stock.');
  const product: Product = {
    ...base,
    price,
    originalPrice: defaultVariant && defaultVariant.regularPrice > price ? defaultVariant.regularPrice : undefined,
    stock: total,
    description: str(row['longDescription']) || str(row['shortDescription']),
    styleNo: str(row['styleNo']) || undefined,
    image: base.image || defaultColor?.productImages[0]?.image || '',
    images: gallery,
    sizes: unique(allVariants.map(variant => variant.size)),
    colors: colors.map(color => color.name),
    productDetails: colors
  };
  const relatedProducts: Product[] = [];
  const relatedIds = new Set([product.id]);
  const relatedSlugs = new Set([product.slug]);
  for (const value of Array.isArray(row['relatedProducts']) ? row['relatedProducts'] : []) {
    const related = record(value);
    if (!related || !stock(related['totalQty'])) continue;
    const mapped = basicProduct(related, options, related['totalQty']);
    if (!mapped || relatedIds.has(mapped.id) || relatedSlugs.has(mapped.slug)) continue;
    relatedIds.add(mapped.id);
    relatedSlugs.add(mapped.slug);
    relatedProducts.push(mapped);
  }
  const videoUrl = httpUrl(str(row['videoUrl']))?.href ?? '';
  const tags = unique(str(row['tags']).split(',').map(tag => tag.trim()).filter(Boolean));
  return { product, relatedProducts, videoUrl, tags, warnings };
}
