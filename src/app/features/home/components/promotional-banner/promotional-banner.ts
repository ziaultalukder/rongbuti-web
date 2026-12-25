import {
  Component,
  input
} from '@angular/core';

import { RouterLink } from '@angular/router';

import {
  PromotionalBanner as Banner
} from '../../../../core/models/banner.model';

import {
  Icon
} from '../../../../shared/components/icon/icon';

@Component({
  selector: 'app-promotional-banner',
  standalone: true,
  imports: [
    RouterLink,
    Icon
  ],
  templateUrl: './promotional-banner.html',
  styleUrl: './promotional-banner.scss'
})
export class PromotionalBanner {

  readonly banner = input.required<Banner>();
}