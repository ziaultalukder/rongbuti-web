import {
  Component,
  ElementRef,
  afterNextRender,
  input,
  output,
  signal,
  viewChild
} from '@angular/core';

import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import {
  Product
} from '../../../core/models/product.model';

import { Icon } from '../icon/icon';

@Component({
  selector: 'app-product-quick-view',
  standalone: true,
  imports: [
    CurrencyPipe,
    RouterLink,
    Icon
  ],
  templateUrl: './product-quick-view.html',
  styleUrl: './product-quick-view.scss'
})
export class ProductQuickView {

  readonly product = input.required<Product>();

  readonly closed = output<void>();

  readonly imageFailed = signal(false);

  private readonly dialog =
    viewChild.required<ElementRef<HTMLDialogElement>>(
      'quickViewDialog'
    );

  constructor() {

    afterNextRender(() => {

      const element = this.dialog().nativeElement;

      if (!element.open) {
        element.showModal();
      }
    });
  }

  close(): void {

    this.dialog().nativeElement.close();
  }

  onDialogClose(): void {

    this.closed.emit();
  }

  onBackdropClick(event: MouseEvent): void {

    if (event.target === this.dialog().nativeElement) {
      this.close();
    }
  }
}