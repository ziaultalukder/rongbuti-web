import {
    Injectable,
    inject,
    signal
} from '@angular/core';

import { HttpClient } from '@angular/common/http';
import { Category } from '../models/category.model';

@Injectable({
    providedIn: 'root'
})
export class CategoryService {

    private readonly http = inject(HttpClient);

    private readonly categoryState =
        signal<readonly Category[]>([]);

    private readonly loadingState = signal(false);

    private readonly errorState = signal<string | null>(null);

    private loaded = false;

    readonly categories = this.categoryState.asReadonly();

    readonly loading = this.loadingState.asReadonly();

    readonly error = this.errorState.asReadonly();

    loadCategories(): void {

        if (this.loaded || this.loadingState()) {
            return;
        }

        this.loadingState.set(true);
        this.errorState.set(null);

        this.http
            .get<readonly Category[]>('/data/categories.json')
            .subscribe({

                next: categories => {
                    this.categoryState.set(categories);
                    this.loaded = true;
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

        const search = (
            items: readonly Category[],
            parents: readonly Category[] = []
        ): readonly Category[] => {

            for (const item of items) {

                const currentPath = [...parents, item];

                if (item.slug === slug) {
                    return currentPath;
                }

                if (item.children?.length) {

                    const result = search(
                        item.children,
                        currentPath
                    );

                    if (result.length) {
                        return result;
                    }
                }
            }

            return [];
        };

        return search(this.categories());
    }
}