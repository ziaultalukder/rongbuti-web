import {
    Injectable,
    PLATFORM_ID,
    inject
} from '@angular/core';

import {
    isPlatformBrowser
} from '@angular/common';

@Injectable({
    providedIn: 'root'
})
export class BrowserStorageService {

    private readonly platformId =
        inject(PLATFORM_ID);

    readonly isBrowser =
        isPlatformBrowser(this.platformId);

    get<T>(key: string): T | null {

        if (!this.isBrowser) {
            return null;
        }

        try {

            const value = localStorage.getItem(key);

            return value
                ? JSON.parse(value) as T
                : null;

        } catch {

            return null;
        }
    }

    set<T>(key: string, value: T): boolean {

        if (!this.isBrowser) {
            return false;
        }

        try {

            localStorage.setItem(
                key,
                JSON.stringify(value)
            );

            return true;

        } catch {

            return false;
        }
    }

    remove(key: string): boolean {

        if (!this.isBrowser) {
            return false;
        }

        try {

            localStorage.removeItem(key);

            return true;

        } catch {

            return false;
        }
    }
}