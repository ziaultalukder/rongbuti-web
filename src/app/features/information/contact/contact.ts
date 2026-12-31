import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import type { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Icon } from '../../../shared/components/icon/icon';
import { FOOTER_CONFIG } from '../../../layouts/footer/data/footer.config';
import { CONTACT_TOPICS } from '../data/information-data';

function trimmedMinimum(min: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null =>
    typeof control.value === 'string' && control.value.trim().length >= min
      ? null : { requiredText: true };
}

function validTopic(control: AbstractControl): ValidationErrors | null {
  return CONTACT_TOPICS.some(topic => topic === control.value) ? null : { invalidTopic: true };
}

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, Icon],
  templateUrl: './contact.html',
  styleUrls: ['../information-page.scss', './contact.scss']
})
export class Contact {
  readonly topics = CONTACT_TOPICS;
  readonly contacts = FOOTER_CONFIG.contacts.filter(contact => contact.value.trim().length > 0);
  readonly attempted = signal(false);
  readonly completed = signal(false);

  readonly form = new FormGroup({
    fullName: new FormControl('', { nonNullable: true, validators: [trimmedMinimum(2), Validators.maxLength(100)] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email, Validators.maxLength(150)] }),
    topic: new FormControl('', { nonNullable: true, validators: [validTopic] }),
    orderReference: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(100)] }),
    message: new FormControl('', { nonNullable: true, validators: [trimmedMinimum(10), Validators.maxLength(1500)] })
  });

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.completed.set(false));
  }

  invalid(control: AbstractControl): boolean {
    return control.invalid && (control.touched || this.attempted());
  }

  submit(): void {
    this.attempted.set(true);
    this.completed.set(false);
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    // UI-only demonstration. No HTTP call, email, storage or ticket creation.
    this.form.reset();
    this.attempted.set(false);
    this.completed.set(true);
  }
}
