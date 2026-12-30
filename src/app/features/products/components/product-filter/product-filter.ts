import {
  Component,
  afterNextRender,
  inject,
  input,
  output,
  signal
} from '@angular/core';

import {
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import {
  CategoryService
} from '../../../../core/services/category.service';

import {
  ProductFilters,
  ProductFilterOptions
} from '../../../../core/models/product-filter.model';

import {
  Icon
} from '../../../../shared/components/icon/icon';

type FilterGroup =
  | 'sizes'
  | 'colors'
  | 'brands';

@Component({
  selector: 'app-product-filter',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    Icon
  ],
  templateUrl: './product-filter.html',
  styleUrl: './product-filter.scss'
})
export class ProductFilter {

  readonly categoryService =
    inject(CategoryService);

  readonly categories =
    this.categoryService.categories;

  readonly searchMode = input(false);

  readonly filters =
    input.required<ProductFilters>();

  readonly options =
    input.required<ProductFilterOptions>();

  readonly filterChange =
    output<Partial<ProductFilters>>();

  readonly resetFilters =
    output<void>();

  readonly priceError = signal('');

  readonly expandedSections = signal([
    'categories',
    'price',
    'sizes',
    'colors',
    'brands',
    'availability'
  ]);

  private readonly colorMap:
    Record<string, string> = {

      green: '#176B52',
      black: '#222222',
      white: '#FFFFFF',
      blue: '#31578A',
      beige: '#D9C6AA',
      red: '#DC2626',
      yellow: '#EAB308',
      gray: '#6B7280',
      grey: '#6B7280',
      pink: '#EC4899',
      brown: '#92400E',
      navy: '#172554',
      orange: '#F97316',
      purple: '#9333EA'

    };

  constructor() {

    afterNextRender(() => {
      this.categoryService.loadCategories();
    });
  }

  toggleSection(section: string): void {

    this.expandedSections.update(sections =>
      sections.includes(section)
        ? sections.filter(value => value !== section)
        : [...sections, section]
    );
  }

  isExpanded(section: string): boolean {

    return this.expandedSections()
      .includes(section);
  }

  isSelected(
    group: FilterGroup,
    value: string
  ): boolean {

    return this.filters()[group]
      .includes(value);
  }

  toggleOption(
    group: FilterGroup,
    value: string
  ): void {

    const current = this.filters()[group];

    const next = current.includes(value)
      ? current.filter(item => item !== value)
      : [...current, value];

    this.filterChange.emit({
      [group]: next
    });
  }

  getColor(color: string): string {

    return this.colorMap[color.toLowerCase()]
      ?? '#E5E7EB';
  }

  applyPrice(
    minValue: string,
    maxValue: string
  ): void {

    this.priceError.set('');

    const min = minValue.trim() === ''
      ? null
      : Number(minValue);

    const max = maxValue.trim() === ''
      ? null
      : Number(maxValue);

    if (
      (min !== null &&
        (!Number.isFinite(min) || min < 0)) ||
      (max !== null &&
        (!Number.isFinite(max) || max < 0))
    ) {

      this.priceError.set(
        'Please enter a valid price.'
      );

      return;
    }

    if (
      min !== null &&
      max !== null &&
      min > max
    ) {

      this.priceError.set(
        'Minimum price cannot exceed maximum price.'
      );

      return;
    }

    this.filterChange.emit({
      minPrice: min,
      maxPrice: max
    });
  }

  setAvailability(event: Event): void {

    const target =
      event.target as HTMLInputElement;

    this.filterChange.emit({
      inStock: target.checked
    });
  }

  clearAll(): void {

    this.priceError.set('');

    this.resetFilters.emit();
  }
}