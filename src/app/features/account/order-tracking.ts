import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Icon } from '../../shared/components/icon/icon';
import { DemoAccountService } from './demo-account.service';
import { STATUS_LABELS, trackingSteps } from './account-data';

@Component({
  selector: 'app-order-tracking',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink, Icon],
  templateUrl: './order-tracking.html',
  styleUrl: './order-tracking.scss'
})
export class OrderTracking {
  private readonly demo = inject(DemoAccountService);
  private readonly route = inject(ActivatedRoute);
  readonly invoice = signal('');
  readonly searchedInvoice = signal('');
  readonly attempted = signal(false);
  readonly statusLabels = STATUS_LABELS;
  readonly order = computed(() => this.searchedInvoice() ? this.demo.findOrder(this.searchedInvoice()) : null);
  readonly steps = computed(() => {
    const order = this.order();
    return order ? trackingSteps(order.status) : [];
  });

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe(params => {
      const initial = (params.get('invoice') ?? '').slice(0, 100);
      this.invoice.set(initial);
      this.attempted.set(false);
      this.searchedInvoice.set('');
      if (initial.trim()) this.track();
    });
  }
  updateInvoice(event: Event): void {
    this.invoice.set((event.target as HTMLInputElement).value);
    this.attempted.set(false);
    this.searchedInvoice.set('');
  }
  track(event?: Event): void {
    event?.preventDefault();
    this.attempted.set(true);
    this.searchedInvoice.set(this.invoice().trim().toUpperCase());
  }
  trySample(): void {
    this.invoice.set('DEMO-1003');
    this.track();
  }
}
