import { Component, input } from '@angular/core';

export type IconName =
  | 'menu'
  | 'search'
  | 'heart'
  | 'user'
  | 'cart'
  | 'chevron-down'
  | 'chevron-right'
  | 'truck'
  | 'close'
  | 'bag'
  | 'plus'
  | 'minus'
  | 'trash'
  | 'headphones'
  | 'chevron-left'
  | 'arrow-right'
  | 'pause'
  | 'play'
  | 'shirt'
  | 'footwear'
  | 'watch'
  | 'beauty'
  | 'home'
  | 'laptop'
  | 'smartphone'
  | 'dumbbell'
  | 'shield-check'
  | 'refresh'
  | 'mail'
  | 'check-circle'
  | 'alert-circle'
  | 'facebook'
  | 'instagram'
  | 'youtube'
  | 'phone'
  | 'map-pin'
  | 'clock'
  | 'arrow-up'
  | 'eye';

@Component({
  selector: 'app-icon',
  standalone: true,
  templateUrl: './icon.html',
  styleUrl: './icon.scss'
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input<number>(24);
}