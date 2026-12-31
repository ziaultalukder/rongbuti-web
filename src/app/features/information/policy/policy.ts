import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { Icon } from '../../../shared/components/icon/icon';
import { POLICY_LINKS, resolvePolicy } from '../data/information-data';

@Component({
  selector: 'app-policy',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, Icon],
  templateUrl: './policy.html',
  styleUrls: ['../information-page.scss', './policy.scss']
})
export class Policy {
  private readonly route = inject(ActivatedRoute);
  private readonly data = toSignal(this.route.data, { initialValue: this.route.snapshot.data });
  readonly policy = computed(() => resolvePolicy(this.data()['policyKey']));
  readonly policyLinks = POLICY_LINKS;
}
