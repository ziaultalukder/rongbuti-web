import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { BrowserStorageService } from './browser-storage.service';

export type ToastKind = 'success' | 'info' | 'warning' | 'error';

export interface StoreToast {
  readonly id: number;
  readonly kind: ToastKind;
  readonly message: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly storage = inject(BrowserStorageService);
  private readonly state = signal<readonly StoreToast[]>([]);
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  private sequence = 0;
  readonly messages = this.state.asReadonly();

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      for (const timer of this.timers.values()) clearTimeout(timer);
      this.timers.clear();
    });
  }

  show(message: string, kind: ToastKind = 'success'): void {
    if (!this.storage.isBrowser || !message.trim()) return;
    const text = message.trim();
    const existing = this.messages().find(item => item.kind === kind && item.message === text);
    if (existing) this.dismiss(existing.id);
    const id = ++this.sequence;
    const oldest = this.messages()[0];
    if (oldest && this.messages().length >= 3) this.dismiss(oldest.id);
    this.state.update(items => [...items, { id, kind, message: text }]);

    // Errors/warnings remain visible until dismissal or queue eviction.
    if (kind === 'success' || kind === 'info') this.resume(id);
  }

  dismiss(id: number): void {
    this.pause(id);
    this.state.update(items => items.filter(item => item.id !== id));
  }

  pause(id: number): void {
    const timer = this.timers.get(id);
    if (timer !== undefined) clearTimeout(timer);
    this.timers.delete(id);
  }

  resume(id: number): void {
    this.pause(id);
    const item = this.messages().find(value => value.id === id);
    if (item && (item.kind === 'success' || item.kind === 'info')) {
      this.timers.set(id, setTimeout(() => this.dismiss(id), 5000));
    }
  }
}
