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
import { ToastService } from './toast.service';

@Injectable({
    providedIn: 'root'
})
export class WishlistService {

    private readonly storage =
        inject(BrowserStorageService);

    private readonly toast = inject(ToastService);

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

        const wasSaved = this.contains(productId);
        this.itemState.update(items =>
            items.includes(productId)
                ? items.filter(id => id !== productId)
                : [...items, productId]
        );

        this.persist();
        this.notify(wasSaved ? 'Removed from your wishlist.' : 'Added to your wishlist.', wasSaved);
    }

    remove(productId: number): void {

        if (!this.ready()) {
            return;
        }

        const existed = this.contains(productId);
        this.itemState.update(items =>
            items.filter(id => id !== productId)
        );

        this.persist();
        if (existed) this.notify('Removed from your wishlist.', true);
    }

    clear(): void {

        if (!this.ready()) {
            return;
        }

        const hadItems = this.count() > 0;
        this.itemState.set([]);

        this.persist();
        if (hadItems) this.notify('Wishlist cleared.', true);
    }

    private notify(message: string, informational: boolean): void {
        this.toast.show(this.persistenceFailed()
            ? 'Wishlist changed, but could not be saved in this browser.'
            : message,
            this.persistenceFailed() ? 'warning' : informational ? 'info' : 'success');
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