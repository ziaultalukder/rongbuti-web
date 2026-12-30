import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import type { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { Icon } from '../../shared/components/icon/icon';
import {
  checkoutReturnPath,
  isValidEmail,
  isValidIdentifier,
  isValidNewPassword,
  normalizeMobile,
  resolveAuthMode
} from './auth-validation';

function stringControl(validators: ValidatorFn[]): FormControl<string> {
  return new FormControl('', { nonNullable: true, validators });
}

function textRequired(control: AbstractControl): ValidationErrors | null {
  return typeof control.value === 'string' && control.value.trim() ? null : { required: true };
}

function identifierValidator(control: AbstractControl): ValidationErrors | null {
  return typeof control.value === 'string' && isValidIdentifier(control.value)
    ? null : { identifier: true };
}

function mobileValidator(control: AbstractControl): ValidationErrors | null {
  return typeof control.value === 'string' && normalizeMobile(control.value) !== null
    ? null : { mobile: true };
}

function optionalEmailValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  return typeof value === 'string' && (!value.trim() || isValidEmail(value))
    ? null : { email: true };
}

function newPasswordValidator(control: AbstractControl): ValidationErrors | null {
  return typeof control.value === 'string' && isValidNewPassword(control.value)
    ? null : { newPassword: true };
}

function passwordsMatch(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmation = control.get('confirmPassword')?.value;
  return password === confirmation ? null : { passwordMismatch: true };
}

interface Feedback {
  readonly type: 'success' | 'error';
  readonly message: string;
}

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, Icon],
  templateUrl: './auth.html',
  styleUrl: './auth.scss'
})
export class Auth {
  private readonly route = inject(ActivatedRoute);
  private readonly routeData = toSignal(this.route.data, {
    initialValue: this.route.snapshot.data
  });
  private readonly queryParams = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap
  });

  readonly mode = computed(() => resolveAuthMode(this.routeData()['authMode']));
  readonly returnUrl = computed(() =>
    checkoutReturnPath(this.queryParams().get('returnUrl'))
  );

  readonly returnQuery = computed<Record<string, string>>(() => {
    const query: Record<string, string> = {};
    const path = this.returnUrl();

    if (path) {
      query['returnUrl'] = path;
    }

    return query;
  });

  readonly pageTitle = computed(() => {
    switch (this.mode()) {
      case 'register': return 'Create Account';
      case 'forgot-password': return 'Forgot Password';
      default: return 'Sign In';
    }
  });

  readonly loginForm = new FormGroup({
    identifier: stringControl([textRequired, identifierValidator, Validators.maxLength(150)]),
    password: stringControl([Validators.required, Validators.maxLength(128)]),
    rememberMe: new FormControl(false, { nonNullable: true })
  });

  readonly registerForm = new FormGroup({
    fullName: stringControl([textRequired, Validators.maxLength(100)]),
    mobile: stringControl([textRequired, mobileValidator, Validators.maxLength(22)]),
    email: stringControl([optionalEmailValidator, Validators.maxLength(150)]),
    password: stringControl([Validators.required, newPasswordValidator, Validators.maxLength(128)]),
    confirmPassword: stringControl([Validators.required, Validators.maxLength(128)]),
    acceptTerms: new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] })
  }, { validators: [passwordsMatch] });

  readonly forgotForm = new FormGroup({
    identifier: stringControl([textRequired, identifierValidator, Validators.maxLength(150)])
  });

  readonly loginAttempted = signal(false);
  readonly registerAttempted = signal(false);
  readonly forgotAttempted = signal(false);
  readonly showLoginPassword = signal(false);
  readonly showRegisterPassword = signal(false);
  readonly showConfirmPassword = signal(false);
  readonly feedback = signal<Feedback | null>(null);

  constructor() {
    // Route transitions normally destroy this page. Clear stale feedback when
    // the user edits a form. Do not store or transmit credentials.
    this.loginForm.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.feedback.set(null));
    this.registerForm.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.feedback.set(null));
    this.forgotForm.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.feedback.set(null));
    this.route.data.pipe(takeUntilDestroyed()).subscribe(() => {
      this.feedback.set(null);
      this.clearSensitiveFields();
      this.loginAttempted.set(false);
      this.registerAttempted.set(false);
      this.forgotAttempted.set(false);
    });
  }

  invalid(field: AbstractControl, attempted: boolean): boolean {
    return field.invalid && (field.touched || attempted);
  }

  passwordMismatch(): boolean {
    return this.registerForm.hasError('passwordMismatch') &&
      (this.registerForm.controls.confirmPassword.touched || this.registerAttempted());
  }

  toggleLoginPassword(): void {
    this.showLoginPassword.update(value => !value);
  }

  toggleRegisterPassword(): void {
    this.showRegisterPassword.update(value => !value);
  }

  toggleConfirmPassword(): void {
    this.showConfirmPassword.update(value => !value);
  }

  private clearSensitiveFields(): void {
    this.loginForm.controls.password.reset('', { emitEvent: false });
    this.registerForm.controls.password.reset('', { emitEvent: false });
    this.registerForm.controls.confirmPassword.reset('', { emitEvent: false });
    this.showLoginPassword.set(false);
    this.showRegisterPassword.set(false);
    this.showConfirmPassword.set(false);
  }

  submitLogin(): void {
    if (this.mode() !== 'login') return;
    this.loginAttempted.set(true);
    this.loginForm.markAllAsTouched();
    if (this.loginForm.invalid) {
      this.feedback.set({ type: 'error', message: 'Please enter a valid email or mobile number and password.' });
      return;
    }

    const remember = this.loginForm.controls.rememberMe.value;
    this.clearSensitiveFields();
    this.loginAttempted.set(false);
    this.feedback.set({
      type: 'success',
      message: 'Sign-in form validated. No account has been authenticated.' +
        (remember ? ' Remember me is selected; no session is stored in this demo.' : '')
    });
  }

  submitRegister(): void {
    if (this.mode() !== 'register') return;
    this.registerAttempted.set(true);
    this.registerForm.markAllAsTouched();
    if (this.registerForm.invalid) {
      this.feedback.set({ type: 'error', message: 'Please review the highlighted fields and accept the terms.' });
      return;
    }

    this.clearSensitiveFields();
    this.registerAttempted.set(false);
    this.feedback.set({
      type: 'success',
      message: 'Registration form validated. No customer account has been created.'
    });
  }

  submitForgotPassword(): void {
    if (this.mode() !== 'forgot-password') return;
    this.forgotAttempted.set(true);
    this.forgotForm.markAllAsTouched();
    if (this.forgotForm.invalid) {
      this.feedback.set({ type: 'error', message: 'Please enter a valid email address or Bangladesh mobile number.' });
      return;
    }

    this.forgotAttempted.set(false);
    this.feedback.set({
      type: 'success',
      message: 'Password reset request validated. No SMS, email or OTP has been sent.'
    });
  }
}
