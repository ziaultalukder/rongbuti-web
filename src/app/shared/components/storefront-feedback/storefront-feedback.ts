import { Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import {
  NavigationCancel, NavigationEnd, NavigationError, NavigationSkipped, NavigationStart, Router
} from '@angular/router';
import { ToastService } from '../../../core/services/toast.service';
import { Icon } from '../icon/icon';
import type { IconName } from '../icon/icon';
import type { ToastKind } from '../../../core/services/toast.service';

@Component({
  selector: 'app-storefront-feedback',
  standalone: true,
  imports: [Icon],
  templateUrl: './storefront-feedback.html',
  styleUrl: './storefront-feedback.scss'
})
export class StorefrontFeedback {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly toast = inject(ToastService);
  readonly navigationLoading = signal(false);
  readonly showBackToTop = signal(false);
  private navigationId: number | null = null;
  private navigationTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    afterNextRender(() => {
      const browser = this.document.defaultView;
      if (!browser) return;
      const onScroll = () => this.showBackToTop.set(browser.scrollY > 450);
      onScroll();
      browser.addEventListener('scroll', onScroll, { passive: true });

      const subscription = this.router.events.subscribe(event => {
        if (event instanceof NavigationStart) {
          this.stopLoading();
          this.navigationId = event.id;
          // Avoid flashing a loader on fast local navigations.
          this.navigationTimer = setTimeout(() => {
            if (this.navigationId === event.id) this.navigationLoading.set(true);
          }, 150);
        } else if (event instanceof NavigationEnd || event instanceof NavigationCancel ||
                   event instanceof NavigationError || event instanceof NavigationSkipped) {
          // Ignore completion of a superseded navigation.
          if (this.navigationId !== event.id) return;
          this.stopLoading();
          if (event instanceof NavigationError) {
            this.toast.show('Unable to open this page. Please try again.', 'error');
          }
        }
      });

      this.destroyRef.onDestroy(() => {
        browser.removeEventListener('scroll', onScroll);
        subscription.unsubscribe();
        this.stopLoading();
      });
    });
  }

  private stopLoading(): void {
    if (this.navigationTimer !== undefined) clearTimeout(this.navigationTimer);
    this.navigationTimer = undefined;
    this.navigationId = null;
    this.navigationLoading.set(false);
  }

  backToTop(): void {
    const browser = this.document.defaultView;
    if (!browser) return;
    const reduceMotion = browser.matchMedia('(prefers-reduced-motion: reduce)').matches;
    browser.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' });
  }

  iconFor(kind: ToastKind): IconName {
    if (kind === 'success') return 'check-circle';
    if (kind === 'info') return 'bag';
    return 'alert-circle';
  }

  resumeWhenUnfocused(id: number, event: FocusEvent): void {
    const element = event.currentTarget as HTMLElement;
    if (!element.contains(event.relatedTarget as Node | null) && !element.matches(':hover')) {
      this.toast.resume(id);
    }
  }

  resumeWhenNotFocused(id: number, event: MouseEvent): void {
    const element = event.currentTarget as HTMLElement;
    if (!element.contains(this.document.activeElement)) this.toast.resume(id);
  }
}
