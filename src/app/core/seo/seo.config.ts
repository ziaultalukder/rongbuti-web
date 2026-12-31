export interface StoreSeoConfig {
    readonly siteOrigin: string;
    readonly indexingEnabled: boolean;
    readonly informationPagesPublished: boolean;
    readonly defaultSocialImage: string;
}

// Preview-safe defaults. Set the approved HTTPS origin and enable indexing
// only AFTER replacing demo products and approving store pages/policies.
export const SEO_CONFIG: StoreSeoConfig = {
    siteOrigin: '',
    indexingEnabled: false,
    informationPagesPublished: false,
    defaultSocialImage: ''
};

export const STORE_NAME = 'Rongbuti Store';
export const STORE_DESCRIPTION = 'Discover fashion, lifestyle and everyday essentials at Rongbuti Store.';
export const STORE_CURRENCY = 'BDT';

function isLoopback(hostname: string): boolean {
    return ['localhost', '127.0.0.1', '[::1]'].includes(hostname.toLowerCase());
}

function parseOrigin(value: string): URL | null {
    if (!value.trim()) return null;
    try {
        const url = new URL(value.trim());
        if (url.username || url.password || url.pathname !== '/' || url.search || url.hash) return null;
        if (url.protocol === 'https:' || (url.protocol === 'http:' && isLoopback(url.hostname))) return url;
    } catch { /* Invalid or unfinished configuration. */ }
    return null;
}

export function configuredOrigin(config: StoreSeoConfig): string | null {
    return parseOrigin(config.siteOrigin)?.origin ?? null;
}

// Never use an arbitrary request Host as the canonical production domain.
export function resolveSeoOrigin(config: StoreSeoConfig, requestUrl?: string | null, documentUrl?: string | null): string | null {
    const configured = configuredOrigin(config);
    if (configured) return configured;
    for (const value of [requestUrl, documentUrl]) {
        if (!value) continue;
        try {
            const url = new URL(value);
            if (isLoopback(url.hostname) && ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password) {
                return url.origin;
            }
        } catch { /* No reliable local testing origin. */ }
    }
    return null;
}

export function publishedOrigin(config: StoreSeoConfig): string | null {
    if (!config.indexingEnabled) return null;
    const url = parseOrigin(config.siteOrigin);
    if (!url || url.protocol !== 'https:' || url.port || isLoopback(url.hostname)) return null;
    const host = url.hostname.toLowerCase().replace(/\.$/, '');
    if (!host.includes('.') || host.includes(':') || /^\d+(\.\d+)+$/.test(host)
        || /(?:^|\.)(?:localhost|local|test|invalid|example|internal)$/.test(host)
        || /(?:^|\.)example\.(?:com|org|net)$/.test(host)) return null;
    return url.origin;
}

export function absolutePageUrl(origin: string | null, path: string): string | null {
    if (!origin || !path.startsWith('/') || path.startsWith('//') || path.includes('\\')) return null;
    try {
        const url = new URL(path, origin);
        return url.origin === origin ? url.href : null;
    } catch { return null; }
}

export function absoluteAssetUrl(origin: string | null, value: string | undefined): string | null {
    const source = value?.trim() ?? '';
    if (!source || source.startsWith('//') || source.includes('\\') || /[\u0000-\u001f\u007f]/.test(source)) return null;
    try {
        const url = /^https?:\/\//i.test(source) ? new URL(source)
            : origin && !/^[a-z][a-z0-9+.-]*:/i.test(source) ? new URL(source, origin + '/') : null;
        if (!url || url.username || url.password || !['http:', 'https:'].includes(url.protocol)) return null;
        if (origin?.startsWith('https:') && url.protocol !== 'https:') return null;
        return url.href;
    } catch { return null; }
}
