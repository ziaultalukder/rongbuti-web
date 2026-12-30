import type { Product } from '../models/product.model';

export function normalizeSearch(value: string): string {
  return value.normalize('NFKC').toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ').trim();
}

/** All query words must match; exact names and SKU/style codes rank first. */
export function searchProducts(
  products: readonly Product[],
  query: string
): readonly Product[] {
  const keyword = normalizeSearch(query);
  if (!keyword) return [];

  const tokens = [...new Set(keyword.split(' '))];
  const scoreProduct = (product: Product): number => {
    const names = [product.name, product.slug].map(normalizeSearch);
    const codes = [
      product.sku, product.styleNo,
      ...(product.productDetails ?? []).flatMap(color =>
        color.productVariants.map(variant => variant.sku)
      )
    ].filter((code): code is string => !!code).map(normalizeSearch);
    const details = [
      product.brand, product.description, product.material,
      ...(product.categorySlugs ?? []),
      ...(product.colors ?? []), ...(product.sizes ?? []),
      ...(product.productDetails ?? []).flatMap(color => [
        color.name, ...color.productVariants.map(variant => variant.size)
      ])
    ].filter((value): value is string => !!value).map(normalizeSearch);

    if (codes.includes(keyword)) return 1000;
    if (names.includes(keyword)) return 900;
    const fields = [...names, ...codes, ...details];
    if (!tokens.every(token => fields.some(field => field.includes(token)))) return 0;
    if (names.some(name => name.startsWith(keyword))) return 800;
    if (names.some(name => name.includes(keyword))) return 700;
    if (codes.some(code => code.includes(keyword))) return 600;
    return 100 + tokens.reduce((score, token) =>
      score + (names.some(name => name.includes(token)) ? 10 : 1), 0);
  };

  return products.map(product => ({ product, score: scoreProduct(product) }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(item => item.product);
}
