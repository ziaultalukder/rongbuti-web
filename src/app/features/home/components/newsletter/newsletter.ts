import {
  Component,
  DestroyRef,
  inject,
  signal
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import { RouterLink } from '@angular/router';

import {
  Icon
} from '../../../../shared/components/icon/icon';

import {
  NewsletterService
} from '../../../../core/services/newsletter.service';

import {
  NewsletterStatus
} from '../../../../core/models/newsletter.model';

@Component({
  selector: 'app-newsletter',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    Icon
  ],
  templateUrl: './newsletter.html',
  styleUrl: './newsletter.scss'
})
export class Newsletter {

  private readonly fb =
    inject(FormBuilder);

  private readonly newsletterService =
    inject(NewsletterService);

  private readonly destroyRef =
    inject(DestroyRef);

  readonly status =
    signal<NewsletterStatus>('idle');

  readonly message = signal('');

  readonly form = this.fb.nonNullable.group({

    email: [
      '',
      [
        Validators.required,
        Validators.email,
        Validators.maxLength(254)
      ]
    ],

    consent: [
      false,
      Validators.requiredTrue
    ]

  });

  get email() {
    return this.form.controls.email;
  }

  get consent() {
    return this.form.controls.consent;
  }

  submit(): void {

    if (this.status() === 'loading') {
      return;
    }

    this.email.setValue(
      this.email.value.trim()
    );

    this.status.set('idle');
    this.message.set('');

    if (this.form.invalid) {

      this.form.markAllAsTouched();

      return;
    }

    this.status.set('loading');

    this.newsletterService
      .subscribe(this.form.getRawValue())
      .pipe(
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({

        next: response => {

          this.message.set(response.message);

          if (!response.success) {

            this.status.set('error');

            return;
          }

          if (this.newsletterService.demoMode) {

            this.status.set('demo');

          } else {

            this.status.set('success');

            this.form.reset();
          }
        },

        error: () => {

          this.status.set('error');

          this.message.set(
            'Unable to subscribe. Please try again.'
          );
        }

      });
  }
}