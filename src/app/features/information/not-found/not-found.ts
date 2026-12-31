import { Component, inject, RESPONSE_INIT, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Icon } from '../../../shared/components/icon/icon';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink, Icon],
  templateUrl: './not-found.html',
  styleUrls: ['../information-page.scss', './not-found.scss']
})
export class NotFound {
  private readonly router = inject(Router);
  readonly query = signal('');

  constructor() {
    // Only this wildcard page sets an SSR 404. The token is null on
    // client-side navigation/build, where only the page UI is needed.
    const response = inject(RESPONSE_INIT, { optional: true });
    if (response) response.status = 404;
  }

  searchProducts(): void {
    const query = this.query().trim();
    if (!query) return;
    void this.router.navigate(['/search'], { queryParams: { q: query } });
  }
}
