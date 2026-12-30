import {
    Injectable,
    afterNextRender,
    computed,
    inject,
    signal
} from '@angular/core';

import {
    BrowserStorageService
} from './browser-storage.service';

@Injectable({
    providedIn: 'root'
})
export class WishlistService {

    private readonly storage =
        inject(BrowserStorageService);

    private readonly storageKey =
        'rongbuti.wishlist.v1';

    private readonly itemState =
        signal<readonly number[]>([]);

    private readonly readyState =
        signal(false);

    readonly items =
        this.itemState.asReadonly();

    readonly ready =
        this.readyState.asReadonly();

    readonly count = computed(() =>
        this.items().length
    );

    readonly persistenceFailed = signal(false);

    constructor() {

        afterNextRender(() => {

            const saved = this.storage.get<unknown>(
                this.storageKey
            );

            if (Array.isArray(saved)) {

                this.itemState.set([
                    ...new Set(
                        saved.filter(
                            (id): id is number =>
                                typeof id === 'number' &&
                                Number.isSafeInteger(id) &&
                                id > 0
                        )
                    )
                ]);
            }

            this.readyState.set(true);
        });
    }

    contains(productId: number): boolean {

        return this.items().includes(productId);
    }

    toggle(productId: number): void {

        if (
            !this.ready() ||
            !Number.isSafeInteger(productId) ||
            productId <= 0
        ) {
            return;
        }

        this.itemState.update(items =>
            items.includes(productId)
                ? items.filter(id => id !== productId)
                : [...items, productId]
        );

        this.persist();
    }

    remove(productId: number): void {

        if (!this.ready()) {
            return;
        }

        this.itemState.update(items =>
            items.filter(id => id !== productId)
        );

        this.persist();
    }

    clear(): void {

        if (!this.ready()) {
            return;
        }

        this.itemState.set([]);

        this.persist();
    }

    private persist(): void {

        this.persistenceFailed.set(
            !this.storage.set(
                this.storageKey,
                this.items()
            )
        );
    }
}