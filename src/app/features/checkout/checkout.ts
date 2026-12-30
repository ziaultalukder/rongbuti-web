import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, JsonPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import type { AbstractControl, ValidationErrors } from '@angular/forms';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { CartService } from '../../core/services/cart.service';
import type { CartItem } from '../../core/models/cart.model';
import type { OrderRequest } from '../../core/models/order-request.model';
import { Icon } from '../../shared/components/icon/icon';
import {
  DIVISIONS,
  DEMO_COUPON,
  COUPON_PERCENT,
  getDistricts,
  getAreas,
  isLocationValid
} from './checkout-data';
import {
  calculateCheckoutQuote,
  calculateLineTotal,
  normalizeCoupon,
  normalizeMobile
} from './checkout-calculations';
import type { CheckoutQuote, PaymentMethod } from './checkout-calculations';
import { buildDemoOrderRequest } from './checkout-order.mapper';
import { DemoAccountService } from '../account/demo-account.service';

interface DemoOrder {
  readonly reference: string;
  readonly itemCount: number;
  readonly quote: CheckoutQuote;
  readonly paymentMethod: PaymentMethod;
  readonly request: OrderRequest;
}

function requiredText(control: AbstractControl): ValidationErrors | null {
  return typeof control.value === 'string' && control.value.trim()
    ? null : { required: true };
}

function mobileValidator(control: AbstractControl): ValidationErrors | null {
  return typeof control.value === 'string' && normalizeMobile(control.value)
    ? null : { mobile: true };
}

function textControl(maxLength: number, required = false): FormControl<string> {
  return new FormControl('', {
    nonNullable: true,
    validators: required
      ? [requiredText, Validators.maxLength(maxLength)]
      : [Validators.maxLength(maxLength)]
  });
}

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CurrencyPipe, JsonPipe, RouterLink, ReactiveFormsModule, Icon],
  templateUrl: './checkout.html',
  styleUrl: './checkout.scss'
})
export class Checkout {
  readonly cart = inject(CartService);
  private readonly demoAccount = inject(DemoAccountService);
  readonly divisions = DIVISIONS;
  readonly demoCoupon = DEMO_COUPON;
  readonly couponPercent = COUPON_PERCENT;

  readonly form = new FormGroup({
    fullName: textControl(100, true),
    mobile: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, mobileValidator, Validators.maxLength(22)]
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.email, Validators.maxLength(150)]
    }),
    division: textControl(100, true),
    district: textControl(100, true),
    area: textControl(100, true),
    address: textControl(250, true),
    postcode: new FormControl('', {
      nonNullable: true,
      validators: [Validators.pattern(/^\d{4}$/)]
    }),
    notes: textControl(300),
    paymentMethod: new FormControl<PaymentMethod>('cod', {
      nonNullable: true,
      validators: [Validators.required]
    })
  });

  readonly fields = this.form.controls;
  private readonly division = toSignal(this.fields.division.valueChanges, { initialValue: '' });
  private readonly district = toSignal(this.fields.district.valueChanges, { initialValue: '' });
  readonly paymentMethod = toSignal(this.fields.paymentMethod.valueChanges, {
    initialValue: this.fields.paymentMethod.value
  });

  readonly districts = computed(() => getDistricts(this.division()));
  readonly areas = computed(() => getAreas(this.division(), this.district()));

  readonly enteredCoupon = signal('');
  readonly appliedCoupon = signal('');
  readonly couponError = signal('');
  readonly attempted = signal(false);
  readonly submissionError = signal('');
  readonly confirmation = signal<DemoOrder | null>(null);
  private readonly failedImages = signal<readonly string[]>([]);

  readonly quote = computed(() =>
    calculateCheckoutQuote(this.cart.items(), this.division(), this.district(), this.appliedCoupon())
  );

  constructor() {
    // These subscriptions run only as the reactive controls change and are disposed
    // automatically when this lazy-loaded page is destroyed.
    this.fields.division.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.fields.district.reset('');
      this.fields.area.reset('');
    });

    this.fields.district.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.fields.area.reset('');
    });

    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.submissionError.set('');
    });
  }

  invalid(name: keyof typeof this.fields): boolean {
    const field = this.fields[name];
    return field.invalid && (field.touched || this.attempted());
  }

  updateCoupon(event: Event): void {
    this.enteredCoupon.set((event.target as HTMLInputElement).value);
    this.couponError.set('');
  }

  applyCoupon(event?: Event): void {
    event?.preventDefault();
    if (normalizeCoupon(this.enteredCoupon()) !== DEMO_COUPON) {
      this.couponError.set('This promo code is not valid.');
      return;
    }
    this.enteredCoupon.set(DEMO_COUPON);
    this.appliedCoupon.set(DEMO_COUPON);
    this.couponError.set('');
  }

  removeCoupon(): void {
    this.enteredCoupon.set('');
    this.appliedCoupon.set('');
    this.couponError.set('');
  }

  showImage(image: string): boolean {
    return !!image && !this.failedImages().includes(image);
  }

  imageFailed(image: string): void {
    this.failedImages.update(images => images.includes(image) ? images : [...images, image]);
  }

  lineTotal(item: CartItem): number {
    return calculateLineTotal(item.product.price, item.quantity);
  }

  placeOrder(): void {
    if (this.confirmation()) return;
    this.attempted.set(true);
    this.submissionError.set('');
    this.form.markAllAsTouched();

    if (!this.cart.ready() || this.cart.isEmpty()) {
      this.submissionError.set('Your cart is empty or still loading.');
      return;
    }

    const data = this.form.getRawValue();
    if (this.form.invalid || !isLocationValid(data.division, data.district, data.area)) {
      this.submissionError.set('Please complete the highlighted fields and select a valid delivery location.');
      return;
    }

    if (data.paymentMethod !== 'cod' && data.paymentMethod !== 'online') {
      this.submissionError.set('Please select a valid payment method.');
      return;
    }

    const quote = this.quote();
    if (quote.delivery === null) {
      this.submissionError.set('Please select your delivery district.');
      return;
    }

    // Build the exact Order API contract from the cart snapshot. No API call.
    const request = buildDemoOrderRequest(
      this.cart.items(),
      quote,
      data.paymentMethod,
      this.appliedCoupon(),
      data.notes
    );

    if (!request) {
      this.submissionError.set('Please review your cart. An item has an invalid price, stock or variant, or the order total is invalid.');
      return;
    }

    // The confirmation owns the completed request snapshot, so clearing the
    // reactive cart cannot reset displayed line items, quantity or total.
    this.confirmation.set({
      reference: request.invoice,
      itemCount: request.orderDetails.reduce((sum, item) => sum + item.quantity, 0),
      quote,
      paymentMethod: data.paymentMethod,
      request
    });

    // Local demo success only. In production, move cart.clear() after the
    // real Order API returns an accepted, successful order.
    this.demoAccount.recordCheckout(request, this.cart.items(), data.paymentMethod);
    this.cart.clear();
  }

}
