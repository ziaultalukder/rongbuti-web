import {
  Injectable, inject, signal, TransferState, makeStateKey, PLATFORM_ID, REQUEST
} from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { timeout } from 'rxjs';
import { mapProductList } from '../mappers/product.mapper';
import type { MappedProductPage } from '../mappers/product.mapper';
import type { Product } from '../models/product.model';
import { HOME_PRODUCT_API } from '../data/home-product-api.config';

type HomeProductSnapshot =
  | { readonly kind: 'success'; readonly page: MappedProductPage }
  | { readonly kind: 'error' };

const HOME_PRODUCTS_STATE = makeStateKey<HomeProductSnapshot | null>('rongbuti.home-products.v1');
const LOAD_ERROR = 'Unable to load products. Please try again.';

/**
 * Home feed only: no changes to the demo ProductService until the full list
 * and details endpoints are available. No invented product/variant stock.
 */
@Injectable({ providedIn: 'root' })
export class HomeProductService {
  private readonly http = inject(HttpClient);
  private readonly transfer = inject(TransferState);
  private readonly server = isPlatformServer(inject(PLATFORM_ID));
  private readonly request = inject(REQUEST, { optional: true });

  private readonly itemsState = signal<readonly Product[]>([]);
  private readonly countState = signal(0);
  private readonly rejectedState = signal(0);
  private readonly loadingState = signal(false);
  private readonly errorState = signal<string | null>(null);
  private readonly loadedState = signal(false);

  readonly products = this.itemsState.asReadonly();
  readonly totalItems = this.countState.asReadonly();
  readonly rejectedRows = this.rejectedState.asReadonly();
  readonly loading = this.loadingState.asReadonly();
  readonly error = this.errorState.asReadonly();
  readonly loaded = this.loadedState.asReadonly();

  constructor() {
    // Transfer the sanitized public page, not the complete raw API response.
    // An SSR failure is transferred too so hydration matches the rendered error UI.
    if (!this.server && this.transfer.hasKey(HOME_PRODUCTS_STATE)) {
      const snapshot = this.transfer.get(HOME_PRODUCTS_STATE, null);
      this.transfer.remove(HOME_PRODUCTS_STATE);
      if (snapshot) this.apply(snapshot);
    }
  }

  load(): void {
    if (this.loaded() || this.loading()) return;
    // REQUEST is null in build/route extraction. Building must not depend on
    // a reachable private API; runtime SSR requests do.
    if (this.server && !this.request) return;

    this.loadingState.set(true);
    this.errorState.set(null);

    // SSR calls the fixed LAN API directly. Browser requests use same-origin
    // Angular dev proxy or the built Express server's exact GET route.
    const url = this.server
      ? new URL(HOME_PRODUCT_API.path, HOME_PRODUCT_API.baseUrl).href
      : HOME_PRODUCT_API.path;

    this.http.get<unknown>(url, {
      transferCache: false,
      redirect: 'error',
      credentials: 'omit'
    }).pipe(timeout(HOME_PRODUCT_API.timeoutMs)).subscribe({
      next: payload => {
        try {
          const page = mapProductList(payload, {
            thumbnailBaseUrl: HOME_PRODUCT_API.thumbnailBaseUrl,
            variantImageBaseUrl: ''
          });
          if (page.rejectedRows > 0 && page.products.length === 0) {
            // A non-empty but entirely invalid page is a data error, not an empty catalog.
            this.finish({ kind: 'error' });
            return;
          }
          this.finish({ kind: 'success', page });
        } catch {
          this.finish({ kind: 'error' });
        }
      },
      error: () => this.finish({ kind: 'error' })
    });
  }

  retry(): void {
    if (this.loading()) return;
    this.loadedState.set(false);
    this.load();
  }

  private finish(snapshot: HomeProductSnapshot): void {
    this.apply(snapshot);
    if (this.server) this.transfer.set(HOME_PRODUCTS_STATE, snapshot);
  }

  private apply(snapshot: HomeProductSnapshot): void {
    if (snapshot.kind === 'success') {
      this.itemsState.set(snapshot.page.products);
      this.countState.set(snapshot.page.totalItems);
      this.rejectedState.set(snapshot.page.rejectedRows);
      this.errorState.set(null);
    } else {
      this.itemsState.set([]);
      this.countState.set(0);
      this.rejectedState.set(0);
      this.errorState.set(LOAD_ERROR);
    }
    this.loadedState.set(true);
    this.loadingState.set(false);
  }
}
