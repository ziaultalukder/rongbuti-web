import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-placeholder-page',
  standalone: true,
  template: `
    <section class="container">
      <div class="placeholder">

        <h1>{{ data()?.['title'] || 'Rongbuti Store' }}</h1>

        @if (queryParams()?.get('q'); as query) {
          <p>Search results for: {{ query }}</p>
        }

        @if (params()?.get('slug'); as category) {
          <p>Category: {{ category }}</p>
        }

        <p>This page will be available in an upcoming phase.</p>

      </div>
    </section>
  `,
  styles: `
    .placeholder {
      margin-block: 24px;
      padding: 60px 24px;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-xl);
      background: var(--color-surface);
      text-align: center;
    }

    p {
      margin-top: 12px;
      color: var(--color-text-secondary);
    }
  `
})
export class PlaceholderPage {

  private readonly route = inject(ActivatedRoute);

  readonly data = toSignal(this.route.data);

  readonly queryParams = toSignal(this.route.queryParamMap);

  readonly params = toSignal(this.route.paramMap);
}