import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Category } from '../../../../core/models/category.model';
import { Icon } from '../../../../shared/components/icon/icon';

@Component({
  selector: 'app-category-strip',
  standalone: true,
  imports: [RouterLink, Icon],
  templateUrl: './category-strip.html',
  styleUrl: './category-strip.scss'
})
export class CategoryStrip {
  readonly title = input.required<string>();
  readonly entries = input.required<readonly { category: Category; count: number }[]>();
}
