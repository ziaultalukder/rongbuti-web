import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../icon/icon';
import type { IconName } from '../icon/icon';

@Component({
  selector: 'app-collection-state',
  standalone: true,
  imports: [RouterLink, Icon],
  templateUrl: './collection-state.html',
  styleUrl: './collection-state.scss'
})
export class CollectionState {
  readonly icon = input<IconName>('bag');
  readonly heading = input.required<string>();
  readonly description = input.required<string>();
  readonly actionLabel = input('');
  readonly route = input('');
  readonly error = input(false);
  readonly action = output<void>();
}
