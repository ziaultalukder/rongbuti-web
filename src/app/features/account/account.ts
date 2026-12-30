import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import type { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { toSignal, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Icon } from '../../shared/components/icon/icon';
import { DIVISIONS, getDistricts, getAreas, isLocationValid } from '../checkout/checkout-data';
import { normalizeMobile, isValidEmail, isValidNewPassword } from '../auth/auth-validation';
import { DemoAccountService } from './demo-account.service';
import { resolveAccountView, filterOrders, STATUS_LABELS, ORDER_STATUSES } from './account-data';
import type { DemoAddress, OrderStatus } from './account-data';

function text(initial = '', validators: ValidatorFn[] = []): FormControl<string> {
  return new FormControl(initial, { nonNullable: true, validators });
}
function requiredText(control: AbstractControl): ValidationErrors | null {
  return typeof control.value === 'string' && control.value.trim() ? null : { required: true };
}
function validMobile(control: AbstractControl): ValidationErrors | null {
  return typeof control.value === 'string' && normalizeMobile(control.value) ? null : { mobile: true };
}
function validEmail(control: AbstractControl): ValidationErrors | null {
  return typeof control.value === 'string' && (!control.value.trim() || isValidEmail(control.value)) ? null : { email: true };
}
function validNewPassword(control: AbstractControl): ValidationErrors | null {
  return typeof control.value === 'string' && isValidNewPassword(control.value) ? null : { password: true };
}
function required(max: number): ValidatorFn[] {
  return [requiredText, Validators.maxLength(max)];
}

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink, ReactiveFormsModule, Icon],
  templateUrl: './account.html',
  styleUrl: './account.scss'
})
export class Account {
  readonly demo = inject(DemoAccountService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly routeData = toSignal(this.route.data, { initialValue: this.route.snapshot.data });
  private readonly routeParams = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });
  readonly view = computed(() => resolveAccountView(this.routeData()['accountView']));
  readonly selectedOrder = computed(() => this.demo.findOrder(this.routeParams().get('invoice') ?? ''));

  readonly nav = [
    { view: 'overview', path: '/account', label: 'Dashboard' },
    { view: 'orders', path: '/account/orders', label: 'My Orders' },
    { view: 'profile', path: '/account/profile', label: 'My Profile' },
    { view: 'addresses', path: '/account/addresses', label: 'Saved Addresses' },
    { view: 'password', path: '/account/change-password', label: 'Change Password' }
  ] as const;
  readonly title = computed(() =>
    this.view() === 'order-detail' ? 'Order Details'
      : this.nav.find(item => item.view === this.view())?.label ?? 'Dashboard'
  );
  readonly statusLabels = STATUS_LABELS;
  readonly statuses = ORDER_STATUSES;
  readonly statusFilter = signal<OrderStatus | 'all'>('all');
  readonly orderSearch = signal('');
  readonly filteredOrders = computed(() => filterOrders(this.demo.orders(), this.statusFilter(), this.orderSearch()));
  readonly recentOrders = computed(() => this.demo.orders().slice(0, 3));
  readonly activeOrderCount = computed(() => this.demo.orders().filter(o => o.status !== 'delivered' && o.status !== 'cancelled').length);
  readonly deliveredCount = computed(() => this.demo.orders().filter(o => o.status === 'delivered').length);
  readonly defaultAddress = computed(() => this.demo.addresses().find(address => address.isDefault) ?? null);
  readonly initials = computed(() => this.demo.profile().fullName.trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0).toUpperCase()).join('') || 'D');
  readonly failedImages = signal<readonly string[]>([]);

  readonly notice = signal<{ type: 'success' | 'error'; text: string } | null>(null);
  readonly profileAttempted = signal(false);
  readonly addressAttempted = signal(false);
  readonly passwordAttempted = signal(false);

  readonly profileForm = new FormGroup({
    fullName: text(this.demo.profile().fullName, required(100)),
    mobile: text(this.demo.profile().mobile, [requiredText, validMobile, Validators.maxLength(22)]),
    email: text(this.demo.profile().email, [validEmail, Validators.maxLength(150)])
  });

  readonly divisions = DIVISIONS;
  readonly addressOpen = signal(false);
  readonly editingAddressId = signal<number | null>(null);
  readonly deleteAddressId = signal<number | null>(null);
  readonly addressForm = new FormGroup({
    label: text('', required(32)),
    fullName: text('', required(100)),
    mobile: text('', [requiredText, validMobile, Validators.maxLength(22)]),
    division: text('', required(100)),
    district: text('', required(100)),
    area: text('', required(100)),
    address: text('', required(250)),
    postcode: text('', [Validators.pattern(/^\d{4}$/)])
  });
  private readonly selectedDivision = toSignal(this.addressForm.controls.division.valueChanges, { initialValue: '' });
  private readonly selectedDistrict = toSignal(this.addressForm.controls.district.valueChanges, { initialValue: '' });
  readonly districts = computed(() => getDistricts(this.selectedDivision()));
  readonly areas = computed(() => getAreas(this.selectedDivision(), this.selectedDistrict()));

  readonly passwordForm = new FormGroup({
    current: text('', [Validators.required, Validators.maxLength(128)]),
    password: text('', [Validators.required, validNewPassword]),
    confirmation: text('', [Validators.required, Validators.maxLength(128)])
  });
  readonly showPassword = signal(false);

  constructor() {
    this.addressForm.controls.division.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.addressForm.controls.district.reset('');
      this.addressForm.controls.area.reset('');
    });
    this.addressForm.controls.district.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.addressForm.controls.area.reset('');
    });
    this.route.data.pipe(takeUntilDestroyed()).subscribe(() => {
      this.notice.set(null);
      this.passwordForm.reset();
      this.showPassword.set(false);
      this.passwordAttempted.set(false);
    });
  }

  isInvalid(field: AbstractControl, attempted: boolean): boolean {
    return field.invalid && (field.touched || attempted);
  }
  isActive(name: string): boolean {
    return this.view() === name || (name === 'orders' && this.view() === 'order-detail');
  }
  searchOrders(event: Event): void {
    this.orderSearch.set((event.target as HTMLInputElement).value);
  }
  changeFilter(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.statusFilter.set(this.statuses.find(status => status === value) ?? 'all');
  }
  itemCount(order: { readonly items: readonly { readonly quantity: number }[] }): number {
    return order.items.reduce((sum, item) => sum + item.quantity, 0);
  }
  showImage(url: string): boolean {
    return !!url && !this.failedImages().includes(url);
  }
  imageFailed(url: string): void {
    this.failedImages.update(images => images.includes(url) ? images : [...images, url]);
  }
  saveProfile(): void {
    this.profileAttempted.set(true);
    this.profileForm.markAllAsTouched();
    const value = this.profileForm.getRawValue();
    const mobile = normalizeMobile(value.mobile);
    if (this.profileForm.invalid || !mobile) {
      this.notice.set({ type: 'error', text: 'Please review the highlighted profile fields.' });
      return;
    }
    this.demo.updateProfile({ fullName: value.fullName.trim(), mobile, email: value.email.trim() });
    this.profileForm.setValue({ ...this.demo.profile() });
    this.profileAttempted.set(false);
    this.notice.set({ type: 'success', text: 'Demo profile updated for this tab.' });
  }
  openAddress(address?: DemoAddress): void {
    this.notice.set(null);
    this.deleteAddressId.set(null);
    this.addressAttempted.set(false);
    this.editingAddressId.set(address?.id ?? null);
    this.addressForm.reset();
    const controls = this.addressForm.controls;
    controls.label.setValue(address?.label ?? '');
    controls.fullName.setValue(address?.fullName ?? this.demo.profile().fullName);
    controls.mobile.setValue(address?.mobile ?? this.demo.profile().mobile);
    // Cascading controls intentionally set in parent-to-child order.
    controls.division.setValue(address?.division ?? '');
    controls.district.setValue(address?.district ?? '');
    controls.area.setValue(address?.area ?? '');
    controls.address.setValue(address?.address ?? '');
    controls.postcode.setValue(address?.postcode ?? '');
    this.addressOpen.set(true);
  }
  cancelAddress(): void {
    this.addressOpen.set(false);
    this.editingAddressId.set(null);
    this.addressAttempted.set(false);
    this.notice.set(null);
    this.addressForm.reset();
  }
  saveAddress(): void {
    this.addressAttempted.set(true);
    this.addressForm.markAllAsTouched();
    const value = this.addressForm.getRawValue();
    const mobile = normalizeMobile(value.mobile);
    if (this.addressForm.invalid || !mobile || !isLocationValid(value.division, value.district, value.area)) {
      this.notice.set({ type: 'error', text: 'Complete the address and select a valid delivery location.' });
      return;
    }
    const updated = this.demo.saveAddress({
      ...value, label: value.label.trim(), fullName: value.fullName.trim(),
      mobile, address: value.address.trim(), postcode: value.postcode.trim()
    }, this.editingAddressId());
    if (!updated) {
      this.notice.set({ type: 'error', text: 'This address is no longer available.' });
      return;
    }
    this.cancelAddress();
    this.notice.set({ type: 'success', text: 'Demo address saved for this tab.' });
  }
  requestDelete(id: number): void {
    this.deleteAddressId.set(id);
  }
  cancelDelete(): void {
    this.deleteAddressId.set(null);
  }
  confirmDelete(id: number): void {
    if (this.deleteAddressId() !== id) return;
    this.demo.removeAddress(id);
    if (this.editingAddressId() === id) this.cancelAddress();
    this.cancelDelete();
    this.notice.set({ type: 'success', text: 'Demo address removed.' });
  }
  setDefault(id: number): void {
    this.demo.setDefaultAddress(id);
    this.notice.set({ type: 'success', text: 'Default demo address updated.' });
  }
  togglePassword(): void {
    this.showPassword.update(value => !value);
  }
  passwordMismatch(): boolean {
    return this.passwordForm.controls.password.value !== this.passwordForm.controls.confirmation.value &&
      (this.passwordForm.controls.confirmation.touched || this.passwordAttempted());
  }
  changePassword(): void {
    this.passwordAttempted.set(true);
    this.passwordForm.markAllAsTouched();
    const data = this.passwordForm.getRawValue();
    if (this.passwordForm.invalid || data.password !== data.confirmation || data.current === data.password) {
      this.notice.set({ type: 'error', text: 'Enter a new password of at least 8 characters, different from the current password, and confirm it.' });
      return;
    }
    this.passwordForm.reset();
    this.passwordAttempted.set(false);
    this.showPassword.set(false);
    this.notice.set({ type: 'success', text: 'Password change form validated. No real password has been changed.' });
  }
  exitDemo(): void {
    this.demo.resetDemoProfile();
    this.passwordForm.reset();
    void this.router.navigate(['/login']);
  }
}
