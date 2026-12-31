import {
    Injectable,
    TransferState,
    inject,
    signal
} from '@angular/core';

import { HttpClient } from '@angular/common/http';
import type { Category } from '../models/category.model';
import { normalizeCategoryPayload } from '../data/category-payload';
import { SSR_CATEGORIES, CATEGORY_STATE_KEY } from '../data/category-bootstrap';
import { findCategoryPath } from '../utils/category-tree';

@Injectable({
    providedIn: 'root'
})
export class CategoryService {

    private readonly http = inject(HttpClient);

    private readonly categoryState =
        signal<readonly Category[]>([]);

    private readonly loadingState = signal(false);

    private readonly errorState = signal<string | null>(null);

    private readonly loadedState = signal(false);
    readonly loaded = this.loadedState.asReadonly();

    readonly categories = this.categoryState.asReadonly();

    readonly loading = this.loadingState.asReadonly();

    readonly error = this.errorState.asReadonly();

    constructor() {
        const transfer = inject(TransferState);
        const serverCategories = inject(SSR_CATEGORIES, { optional: true });
        if (transfer.hasKey(CATEGORY_STATE_KEY)) {
            const restored = transfer.get(CATEGORY_STATE_KEY, null);
            transfer.remove(CATEGORY_STATE_KEY);
            if (restored !== null) {
                this.categoryState.set(restored);
                this.loadedState.set(true);
            }
        } else if (serverCategories !== null) {
            // Only the public local category fixture is transferred, never customer data.
            this.categoryState.set(serverCategories);
            this.loadedState.set(true);
            transfer.set(CATEGORY_STATE_KEY, serverCategories);
        }
    }

    loadCategories(): void {

        if (this.loaded() || this.loadingState()) {
            return;
        }

        this.loadingState.set(true);
        this.errorState.set(null);

        this.http
            .get<unknown>('/data/categories.json')
            .subscribe({

                next: categories => {
                    // Continue supporting the existing normalized local JSON,
                    // and also accept the categoryId/firstChildren API-shaped
                    // local fixture when the backend integration is added later.
                    try {
                        this.categoryState.set(normalizeCategoryPayload(categories));
                        this.loadedState.set(true);
                    } catch {
                        this.errorState.set('Unable to load categories. Please try again.');
                    }
                    this.loadingState.set(false);
                },

                error: () => {
                    this.errorState.set(
                        'Unable to load categories. Please try again.'
                    );

                    this.loadingState.set(false);
                }

            });
    }

    findBySlug(slug: string): Category | undefined {

        const path = this.findPath(slug);

        return path[path.length - 1];
    }

    findPath(slug: string): readonly Category[] {

        return findCategoryPath(this.categories(), slug);
    }
}
