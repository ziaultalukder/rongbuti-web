import type { Product } from '../models/product.model';
import type { Category } from '../models/category.model';
import { categoryKey, findCategoryPath, flattenCategoryTree, selectCategoryProducts } from '../utils/category-tree';
import { absoluteAssetUrl, absolutePageUrl, publishedOrigin, STORE_DESCRIPTION, STORE_NAME } from './seo.config';
import type { StoreSeoConfig } from './seo.config';
import { buildProductSchema, metaDescription, plainText, productImageUrls, productPath } from './product-schema';
import type { JsonLd } from './product-schema';

interface StaticPage {
    readonly title: string;
    readonly description: string;
    readonly kind?: 'collection' | 'information';
}

export const PUBLIC_PAGES: Readonly<Record<string, StaticPage>> = {
    '/': { title: STORE_NAME, description: STORE_DESCRIPTION },
    '/products': { title: 'All Products', description: 'Browse the Rongbuti product collection and find your next favorite.', kind: 'collection' },
    '/categories': { title: 'Shop by Category', description: 'Explore product categories and collections at Rongbuti Store.', kind: 'collection' },
    '/fashion': { title: 'Fashion', description: 'Browse clothing, styles and fashion essentials at Rongbuti.', kind: 'collection' },
    '/electronics': { title: 'Electronics', description: 'Discover electronics and technology accessories at Rongbuti.', kind: 'collection' },
    '/new-arrivals': { title: 'New Arrivals', description: 'Discover the latest additions to the Rongbuti collection.', kind: 'collection' },
    '/trending': { title: 'Trending Products', description: 'Explore trending products selected from the Rongbuti catalog.', kind: 'collection' },
    '/offers': { title: 'Special Offers', description: 'Browse products with current catalog offers at Rongbuti.', kind: 'collection' },
    '/about': { title: 'About Us', description: 'Learn about Rongbuti Store and explore our collection of everyday essentials.' },
    '/contact': { title: 'Contact Us', description: 'Find contact and inquiry information for Rongbuti Store.', kind: 'information' },
    '/support': { title: 'Help & Support', description: 'Find shopping, order and account information in the Rongbuti help center.', kind: 'information' },
    '/shipping-policy': { title: 'Shipping Policy', description: 'Find information about shipping and delivery at Rongbuti.', kind: 'information' },
    '/return-policy': { title: 'Return & Refund Policy', description: 'Read the Rongbuti return and refund information.', kind: 'information' },
    '/privacy-policy': { title: 'Privacy Policy', description: 'Read privacy information for Rongbuti Store.', kind: 'information' },
    '/terms-and-conditions': { title: 'Terms & Conditions', description: 'Read store terms and conditions for Rongbuti.', kind: 'information' }
};

const PRIVATE_ROUTES = new Set(['/cart','/checkout','/wishlist','/login','/register','/forgot-password','/order-tracking','/account']);
const FILTER_PARAMS = new Set(['q','category','minPrice','maxPrice','size','color','brand','inStock','sort']);
const PAGE_SIZE = 12; // Matches ProductList.pageSize.

export function isPrivateRoute(path: string): boolean {
    return PRIVATE_ROUTES.has(path) || path.startsWith('/account/');
}

function withBrand(title: string): string {
    return title === STORE_NAME ? title : title + ' | Rongbuti';
}

function decodeSegment(segment: string): string | null {
    try {
        const value = decodeURIComponent(segment);
        return value && value === value.trim() && !/[\/\\?#;\u0000-\u001f\u007f]/.test(value) && !['.', '..'].includes(value)
            ? value : null;
    } catch { return null; }
}

function parsePath(url: string): { path: string; params: URLSearchParams } | null {
    if (!url.startsWith('/') || url.startsWith('//') || url.includes('\\')) return null;
    try {
        const parsed = new URL(url, 'https://route.invalid');
        const segments = parsed.pathname.replace(/\/+$/, '').split('/').slice(1);
        const decoded = segments.map(segment => decodeSegment(segment));
        if (decoded.some(segment => segment === null)) return null;
        return { path: decoded.length ? '/' + decoded.join('/') : '/', params: parsed.searchParams };
    } catch { return null; }
}

function pathSegment(value: string): string | null {
    if (!value || value !== value.trim() || /[\/\\?#;\u0000-\u001f\u007f]/.test(value) || ['.', '..'].includes(value)) return null;
    try { return encodeURIComponent(value); } catch { return null; }
}

export function categoryCanonicalPath(slug: string): string | null {
    const key = categoryKey(slug);
    if (key === 'fashion' || key === 'electronics') return '/' + key;
    const segment = pathSegment(slug);
    return segment ? '/category/' + segment : null;
}

interface MatchedCategory {
    readonly slug: string;
    readonly title: string;
    readonly count: number;
    readonly ancestors: readonly Category[];
    readonly known: boolean;
}

function friendlyName(slug: string): string {
    return slug.replace(/-/g, ' ').replace(/\b\w/g, value => value.toUpperCase());
}

function matchCategory(slug: string, products: readonly Product[], categories: readonly Category[]): MatchedCategory {
    const path = findCategoryPath(categories, slug);
    const category = path[path.length - 1];
    const demoSlug = products.flatMap(product => product.categorySlugs ?? [])
        .find(value => categoryKey(value) === categoryKey(slug));
    const actual = category?.slug ?? demoSlug ?? slug;
    return {
        slug: actual,
        title: category?.displayName || category?.name || friendlyName(actual),
        count: selectCategoryProducts(products, actual, category).length,
        ancestors: path,
        known: !!category || !!demoSlug
    };
}

export interface SeoPage {
    readonly title: string;
    readonly description: string;
    readonly robots: string;
    readonly canonical: string | null;
    readonly image: string | null;
    readonly ogType: 'website' | 'product';
    readonly structuredData: readonly JsonLd[];
    readonly notFound: boolean;
}

export interface SeoContext {
    readonly config: StoreSeoConfig;
    readonly origin: string | null;
    readonly products: readonly Product[];
    readonly categories: readonly Category[];
    readonly categoriesLoaded: boolean;
    readonly fallbackTitle?: string;
}

function breadcrumb(origin: string | null, items: readonly { name: string; path: string }[]): JsonLd | null {
    const entries = items.map((item, index) => ({
        '@type': 'ListItem', position: index + 1, name: item.name, item: absolutePageUrl(origin, item.path)
    }));
    return origin && entries.length > 1 && entries.every(item => !!item.item)
        ? { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: entries } : null;
}

export function createSeoPage(url: string, context: SeoContext): SeoPage {
    const { config, origin, products, categories, categoriesLoaded } = context;
    const route = parsePath(url);
    const path = route?.path ?? '';
    const params = route?.params ?? new URLSearchParams();
    const live = publishedOrigin(config) !== null;
    const fallback = context.fallbackTitle?.trim() || STORE_NAME;
    let title = fallback;
    let description = STORE_DESCRIPTION;
    let canonicalPath: string | null = null;
    let image = absoluteAssetUrl(origin, config.defaultSocialImage);
    let ogType: SeoPage['ogType'] = 'website';
    let eligible = false;
    let privatePage = false;
    let notFound = false;
    let collectionCount: number | null = null;
    const structuredData: JsonLd[] = [];

    if (isPrivateRoute(path)) {
        privatePage = true;
        description = 'Manage your shopping and account at Rongbuti Store.';
        image = null;
    } else if (path === '/search') {
        title = withBrand('Search Results');
        description = 'Find products by name, category or SKU at Rongbuti Store.';
    } else if (path.startsWith('/product/')) {
        const slug = path.slice('/product/'.length);
        const product = products.find(item => item.slug === slug);
        const productUrlPath = product && plainText(product.name) ? productPath(product) : null;
        if (product && productUrlPath) {
            title = plainText(product.name) + ' | ' + STORE_NAME;
            description = metaDescription(product.description, 'Explore ' + plainText(product.name) + ' at Rongbuti Store.');
            canonicalPath = productUrlPath;
            eligible = true;
            ogType = 'product';
            image = productImageUrls(product, origin)[0] ?? image;
            const schema = buildProductSchema(product, origin);
            if (schema) structuredData.push(schema);
            const crumbs = breadcrumb(origin, [
                { name: 'Home', path: '/' }, { name: 'Products', path: '/products' },
                { name: plainText(product.name), path: productUrlPath }
            ]);
            if (crumbs) structuredData.push(crumbs);
        } else {
            title = withBrand('Product Not Found');
            description = 'This product is unavailable or may have been removed.';
            image = null;
            notFound = true;
        }
    } else if (path.startsWith('/category/')) {
        const category = matchCategory(path.slice('/category/'.length), products, categories);
        title = withBrand(category.known ? category.title : 'Category');
        description = category.known
            ? metaDescription(undefined, 'Explore ' + category.title + ' products at Rongbuti Store.')
            : 'Browse available categories at Rongbuti Store.';
        canonicalPath = category.known ? categoryCanonicalPath(category.slug) : null;
        collectionCount = category.count;
        eligible = category.known && category.count > 0;
        notFound = !category.known && categoriesLoaded;
        if (notFound) title = withBrand('Category Not Found');
        if (canonicalPath) {
            const items = [{ name: 'Home', path: '/' }, { name: 'Categories', path: '/categories' }];
            for (const ancestor of category.ancestors) {
                const ancestorPath = categoryCanonicalPath(ancestor.slug);
                if (ancestorPath) items.push({ name: ancestor.displayName || ancestor.name, path: ancestorPath });
            }
            if (!category.ancestors.length) items.push({ name: category.title, path: canonicalPath });
            const crumbs = breadcrumb(origin, items);
            if (crumbs) structuredData.push(crumbs);
        }
    } else if (Object.hasOwn(PUBLIC_PAGES, path)) {
        const page = PUBLIC_PAGES[path];
        title = withBrand(page.title);
        description = page.description;
        canonicalPath = path;
        eligible = page.kind !== 'information' || config.informationPagesPublished;
        if (path === '/fashion' || path === '/electronics') {
            collectionCount = matchCategory(path.slice(1), products, categories).count;
            eligible = collectionCount > 0;
        } else if (path === '/products') {
            eligible = products.length > 0;
        } else if (path === '/categories') {
            eligible = categories.length > 0;
        } else if (path === '/new-arrivals') {
            eligible = products.some(product => product.isNew);
        } else if (path === '/offers') {
            eligible = products.some(product => (product.originalPrice ?? 0) > product.price);
        } else if (path === '/trending') {
            collectionCount = products.filter(product => product.isTrending === true).length;
            eligible = collectionCount > 0;
        }
        if (path === '/' && origin) structuredData.push({
            '@context': 'https://schema.org', '@type': 'WebSite', name: STORE_NAME, url: origin + '/'
        });
    } else {
        title = withBrand('Page Not Found');
        description = 'The page you are looking for may have moved or no longer exists.';
        image = null;
        notFound = true;
    }

    if (canonicalPath && (path.startsWith('/category/') || PUBLIC_PAGES[path]?.kind === 'collection')) {
        let hasFilters = false;
        params.forEach((value, key) => { if (FILTER_PARAMS.has(key) && value.trim()) hasFilters = true; });
        if (hasFilters) {
            eligible = false;
            canonicalPath = null;
            structuredData.length = 0;
        } else if (collectionCount !== null && params.has('page')) {
            const value = params.get('page') ?? '';
            const page = /^[1-9]\d*$/.test(value) ? Number(value) : 1;
            const max = Math.max(1, Math.ceil(collectionCount / PAGE_SIZE));
            if (Number.isSafeInteger(page) && page >= 2 && page <= max) {
                canonicalPath += '?page=' + page;
                title = title.replace(/ \| Rongbuti$/, '') + ' - Page ' + page + ' | Rongbuti';
            } else if (page > max) {
                eligible = false;
                canonicalPath = null;
            }
        }
    }

    if (notFound) {
        eligible = false;
        canonicalPath = null;
        structuredData.length = 0;
    }
    const canonical = canonicalPath ? absolutePageUrl(origin, canonicalPath) : null;
    return {
        title,
        description,
        robots: !live || privatePage || notFound ? 'noindex, nofollow'
            : eligible && canonical ? 'index, follow' : 'noindex, follow',
        canonical,
        image,
        ogType,
        structuredData,
        notFound
    };
}

export function sitemapPaths(products: readonly Product[], categories: readonly Category[]): string[] {
    const paths = new Set(Object.keys(PUBLIC_PAGES));
    for (const product of products) {
        const path = productPath(product);
        if (path && plainText(product.name)) paths.add(path);
    }
    for (const { category } of flattenCategoryTree(categories)) {
        const path = categoryCanonicalPath(category.slug);
        if (path) paths.add(path);
    }
    for (const product of products) {
        for (const slug of product.categorySlugs ?? []) {
            const category = matchCategory(slug, products, categories);
            const path = categoryCanonicalPath(category.slug);
            if (path) paths.add(path);
        }
    }
    return [...paths];
}

function xmlEscape(value: string): string {
    return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

export function buildSitemap(config: StoreSeoConfig, products: readonly Product[], categories: readonly Category[]): string | null {
    const origin = publishedOrigin(config);
    if (!origin) return null;
    const context: SeoContext = { config, origin, products, categories, categoriesLoaded: true };
    const urls = [...new Set(sitemapPaths(products, categories).flatMap(path => {
        const page = createSeoPage(path, context);
        return page.robots === 'index, follow' && page.canonical ? [page.canonical] : [];
    }))];
    // Split into multiple sitemaps in the future for very large API catalogs.
    if (!urls.length || urls.length > 50000) return null;
    const xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
        + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + urls.map(url => '  <url><loc>' + xmlEscape(url) + '</loc></url>').join('\n')
        + '\n</urlset>\n';
    // Limit to the protocol's uncompressed size without relying on Node in shared code.
    return new TextEncoder().encode(xml).length <= 52428800 ? xml : null;
}

export function buildRobots(config: StoreSeoConfig): string {
    const origin = publishedOrigin(config);
    // Permit crawlers to read the preview's noindex metadata; robots.txt is not access control.
    return 'User-agent: *\nDisallow:\n' + (origin ? '\nSitemap: ' + origin + '/sitemap.xml\n' : '');
}
