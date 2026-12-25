import {
  Component,
  input,
  output,
  signal
} from '@angular/core';

import { RouterLink } from '@angular/router';

import { Category } from '../../../../core/models/category.model';

import { Icon } from '../../../../shared/components/icon/icon';

@Component({
  selector: 'app-category-menu-item',
  standalone: true,
  imports: [
    RouterLink,
    Icon
  ],
  templateUrl: './category-menu-item.html',
  styleUrl: './category-menu-item.scss'
})
export class CategoryMenuItem {

  readonly category = input.required<Category>();

  readonly selected = output<Category>();

  readonly expanded = signal(false);

  toggle(): void {

    this.expanded.update(value => !value);
  }

  select(category: Category): void {

    this.selected.emit(category);
  }
}