import { DOCUMENT } from '@angular/common';
import { Injectable, REQUEST, RESPONSE_INIT, effect, inject, signal, untracked } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { TitleStrategy } from '@angular/router';
import type { RouterStateSnapshot } from '@angular/router';
import { ProductService } from '../services/product.service';
import { CategoryService } from '../services/category.service';
import { SEO_CONFIG, resolveSeoOrigin, STORE_NAME } from './seo.config';
import { createSeoPage } from './seo-page';
import type { SeoPage } from './seo-page';
import { serializeJsonLd } from './product-schema';

const SCRIPT_ID = 'rongbuti-page-structured-data';

@Injectable()
export class SeoTitleStrategy extends TitleStrategy {
    private readonly title = inject(Title);
    private readonly document = inject(DOCUMENT);
    private readonly catalog = inject(ProductService);
    private readonly categories = inject(CategoryService);
    private readonly request = inject(REQUEST, { optional: true });
    private readonly response = inject(RESPONSE_INIT, { optional: true });
    private readonly activeSnapshot = signal<RouterStateSnapshot | null>(null);

    constructor() {
        super();
        // Recompute category metadata when a previously unavailable tree loads
        // in the browser. Product/variant prices are taken from current data.
        effect(() => {
            const snapshot = this.activeSnapshot();
            if (!snapshot) return;
            this.catalog.products();
            this.categories.categories();
            this.categories.loaded();
            untracked(() => this.apply(snapshot));
        });
    }

    override updateTitle(snapshot: RouterStateSnapshot): void {
        this.activeSnapshot.set(snapshot);
        // Set metadata synchronously on navigation (including initial SSR).
        this.apply(snapshot);
    }

    private apply(snapshot: RouterStateSnapshot): void {
        const origin = resolveSeoOrigin(SEO_CONFIG, this.request?.url, this.document.URL);
        const page = createSeoPage(snapshot.url, {
            config: SEO_CONFIG,
            origin,
            products: this.catalog.products(),
            categories: this.categories.categories(),
            categoriesLoaded: this.categories.loaded(),
            fallbackTitle: this.buildTitle(snapshot)
        });
        this.title.setTitle(page.title);
        this.meta('name', 'description', page.description);
        this.meta('name', 'robots', page.robots);
        this.canonical(page.canonical);
        this.social(page);
        this.structuredData(page);

        // This is a real HTTP status during SSR, not just a visual error page.
        if (page.notFound && this.response) this.response.status = 404;
    }

    private meta(attribute: 'name' | 'property', key: string, content: string | null): void {
        const head = this.document.head;
        const existing = Array.from(head.querySelectorAll('meta[' + attribute + '="' + key + '"]'));
        const [first, ...duplicates] = existing;
        duplicates.forEach(element => element.parentNode?.removeChild(element));
        if (content === null || content === '') {
            if (first) first.parentNode?.removeChild(first);
            return;
        }
        const tag = first ?? this.document.createElement('meta');
        tag.setAttribute(attribute, key);
        tag.setAttribute('content', content);
        if (!first) head.appendChild(tag);
    }

    private canonical(href: string | null): void {
        const head = this.document.head;
        const [first, ...duplicates] = Array.from(head.querySelectorAll('link[rel="canonical"]'));
        duplicates.forEach(item => item.parentNode?.removeChild(item));
        if (!href) {
            if (first) first.parentNode?.removeChild(first);
            return;
        }
        const link = first ?? this.document.createElement('link');
        link.setAttribute('rel', 'canonical');
        link.setAttribute('href', href);
        if (!first) head.appendChild(link);
    }

    private social(page: SeoPage): void {
        this.meta('property', 'og:site_name', STORE_NAME);
        this.meta('property', 'og:title', page.title);
        this.meta('property', 'og:description', page.description);
        this.meta('property', 'og:type', page.ogType);
        this.meta('property', 'og:url', page.canonical);
        this.meta('property', 'og:image', page.image);
        this.meta('name', 'twitter:card', page.image ? 'summary_large_image' : 'summary');
        this.meta('name', 'twitter:title', page.title);
        this.meta('name', 'twitter:description', page.description);
        this.meta('name', 'twitter:image', page.image);
    }

    private structuredData(page: SeoPage): void {
        const head = this.document.head;
        // Manage only our own script. Never touch Angular TransferState scripts.
        const [first, ...duplicates] = Array.from(head.querySelectorAll('script[id="' + SCRIPT_ID + '"]'));
        duplicates.forEach(element => element.parentNode?.removeChild(element));
        if (!page.structuredData.length) {
            if (first) first.parentNode?.removeChild(first);
            return;
        }
        const script = first ?? this.document.createElement('script');
        script.setAttribute('id', SCRIPT_ID);
        script.setAttribute('type', 'application/ld+json');
        script.textContent = serializeJsonLd(page.structuredData);
        if (!first) head.appendChild(script);
    }
}
