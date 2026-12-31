import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../../../shared/components/icon/icon';
import { filterFaqs, SUPPORT_TOPICS } from '../data/information-data';

@Component({
  selector: 'app-support',
  standalone: true,
  imports: [RouterLink, Icon],
  templateUrl: './support.html',
  styleUrls: ['../information-page.scss', './support.scss']
})
export class Support {
  readonly topics = SUPPORT_TOPICS;
  readonly query = signal('');
  readonly faqs = computed(() => filterFaqs(this.query()));
}
