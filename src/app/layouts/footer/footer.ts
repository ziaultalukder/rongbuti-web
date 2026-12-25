import {
  Component,
  PLATFORM_ID,
  computed,
  inject
} from '@angular/core';

import {
  isPlatformBrowser
} from '@angular/common';

import {
  RouterLink
} from '@angular/router';

import {
  Icon
} from '../../shared/components/icon/icon';

import {
  FOOTER_CONFIG
} from './data/footer.config';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [
    RouterLink,
    Icon
  ],
  templateUrl: './footer.html',
  styleUrl: './footer.scss'
})
export class Footer {

  private readonly platformId =
    inject(PLATFORM_ID);

  readonly config = FOOTER_CONFIG;

  readonly currentYear =
    new Date().getUTCFullYear();

  readonly socialLinks = computed(() =>
    this.config.socialLinks.filter(
      item => item.url.startsWith('https://')
    )
  );

  readonly contacts = computed(() =>
    this.config.contacts.filter(
      item => item.value.trim().length > 0
    )
  );

  readonly paymentMethods =
    this.config.paymentMethods;

  readonly legalLinks = [
    {
      label: 'Privacy Policy',
      route: '/privacy-policy'
    },
    {
      label: 'Terms & Conditions',
      route: '/terms-and-conditions'
    }
  ];

  scrollToTop(): void {

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: reducedMotion
        ? 'instant'
        : 'smooth'
    });
  }
}