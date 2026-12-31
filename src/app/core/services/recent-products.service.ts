import { Injectable, afterNextRender, inject, signal } from '@angular/core';
import { BrowserStorageService } from './browser-storage.service';

const STORAGE_KEY = 'rongbuti.recent-products.v1';
const MAX_PRODUCTS = 12;

function validId(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

export function normalizeRecentIds(values: unknown): number[] {
  return Array.isArray(values)
    ? [...new Set(values.filter(validId))].slice(0, MAX_PRODUCTS)
    : [];
}

@Injectable({ providedIn: 'root' })
export class RecentProductsService {
  private readonly storage = inject(BrowserStorageService);
  private readonly state = signal<readonly number[]>([]);
  private readonly readyState = signal(false);
  readonly ids = this.state.asReadonly();
  readonly ready = this.readyState.asReadonly();
  readonly persistenceFailed = signal(false);

  constructor() {
    // Keep the server and initial hydrated markup identical.
    afterNextRender(() => {
      if (!this.storage.isBrowser) return;
      const saved = normalizeRecentIds(this.storage.get<unknown>(STORAGE_KEY));
      const pending = this.state();
      this.state.set(normalizeRecentIds([...pending, ...saved]));
      this.readyState.set(true);
      if (pending.length) this.persist();
    });
  }

  record(id: number): void {
    if (!this.storage.isBrowser || !validId(id)) return;
    const previous = this.state();
    if (previous[0] === id) return;
    this.state.set([id, ...previous.filter(value => value !== id)].slice(0, MAX_PRODUCTS));
    if (this.ready()) this.persist();
  }

  clear(): void {
    if (!this.ready()) return;
    this.state.set([]);
    this.persistenceFailed.set(!this.storage.remove(STORAGE_KEY));
  }

  private persist(): void {
    this.persistenceFailed.set(!this.storage.set(STORAGE_KEY, this.ids()));
  }
}
