import {
  Component,
  computed,
  input,
  output,
  signal
} from '@angular/core';

import { RouterLink } from '@angular/router';

import {
  Category,
  CategoryColumn
} from '../../../../core/models/category.model';

import { Icon } from '../../../../shared/components/icon/icon';

@Component({
  selector: 'app-category-menu',
  standalone: true,
  imports: [
    RouterLink,
    Icon
  ],
  templateUrl: './category-menu.html',
  styleUrl: './category-menu.scss'
})
export class CategoryMenu {

  readonly categories =
    input.required<readonly Category[]>();

  readonly loading = input(false);

  readonly error = input<string | null>(null);

  readonly selected = output<Category>();

  readonly retry = output<void>();

  readonly directorySelected = output<void>();

  readonly activePath =
    signal<readonly Category[]>([]);

  readonly columns = computed<
    readonly CategoryColumn[]
  >(() => {

    const result: CategoryColumn[] = [
      {
        title: 'All Categories',
        items: this.categories()
      }
    ];

    for (const category of this.activePath()) {

      if (!category.children?.length) {
        break;
      }

      result.push({
        title: category.name,
        items: category.children
      });
    }

    return result;
  });

  activate(category: Category, level: number): void {

    this.activePath.update(path => [
      ...path.slice(0, level),
      category
    ]);
  }

  isActive(category: Category, level: number): boolean {

    return this.activePath()[level]?.id === category.id;
  }

  select(category: Category): void {

    this.selected.emit(category);
  }

  onCategoryKeydown(
    event: KeyboardEvent,
    category: Category,
    level: number
  ): void {

    const button = event.currentTarget as HTMLElement;

    const row = button.closest('.category-row');

    const column = button.closest('.category-column');

    switch (event.key) {

      case 'ArrowDown': {

        event.preventDefault();

        const next = row?.nextElementSibling;

        next?.querySelector<HTMLElement>(
          '.category-link'
        )?.focus();

        break;
      }

      case 'ArrowUp': {

        event.preventDefault();

        const previous = row?.previousElementSibling;

        previous?.querySelector<HTMLElement>(
          '.category-link'
        )?.focus();

        break;
      }

      case 'ArrowRight': {

        if (!category.children?.length) {
          return;
        }

        event.preventDefault();

        this.activate(category, level);

        requestAnimationFrame(() => {

          column?.nextElementSibling
            ?.querySelector<HTMLElement>(
              '.category-link'
            )?.focus();

        });

        break;
      }

      case 'ArrowLeft': {

        if (level === 0) {
          return;
        }

        event.preventDefault();

        column?.previousElementSibling
          ?.querySelector<HTMLElement>(
            '.category-row.active .category-link'
          )?.focus();

        break;
      }
    }
  }
}