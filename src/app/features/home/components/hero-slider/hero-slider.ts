import {
  Component,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal
} from '@angular/core';

import { RouterLink } from '@angular/router';

import {
  HeroBanner
} from '../../../../core/models/banner.model';

import {
  Icon
} from '../../../../shared/components/icon/icon';

@Component({
  selector: 'app-hero-slider',
  standalone: true,
  imports: [
    RouterLink,
    Icon
  ],
  templateUrl: './hero-slider.html',
  styleUrl: './hero-slider.scss'
})
export class HeroSlider {

  private readonly destroyRef =
    inject(DestroyRef);

  readonly banners =
    input.required<readonly HeroBanner[]>();

  readonly interval = input(5000);

  readonly activeIndex = signal(0);

  readonly hovered = signal(false);

  readonly focused = signal(false);

  readonly manuallyPaused = signal(false);

  readonly reducedMotion = signal(false);

  private timer:
    ReturnType<typeof setInterval> | null = null;

  private touchStartX: number | null = null;

  private touchStartY: number | null = null;

  readonly activeBanner = computed(() =>
    this.banners()[this.activeIndex()]
    ?? this.banners()[0]
  );

  readonly paused = computed(() =>
    this.hovered() ||
    this.focused() ||
    this.manuallyPaused() ||
    this.reducedMotion()
  );

  constructor() {

    afterNextRender(() => {

      const motionPreference = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      );

      this.reducedMotion.set(
        motionPreference.matches
      );

      const onMotionChange = (
        event: MediaQueryListEvent
      ): void => {

        this.reducedMotion.set(event.matches);
      };

      motionPreference.addEventListener(
        'change',
        onMotionChange
      );

      this.startAutoplay();

      this.destroyRef.onDestroy(() => {

        this.stopAutoplay();

        motionPreference.removeEventListener(
          'change',
          onMotionChange
        );
      });

    });
  }

  next(): void {

    const total = this.banners().length;

    if (total < 2) {
      return;
    }

    this.activeIndex.update(index =>
      (index + 1) % total
    );
  }

  previous(): void {

    const total = this.banners().length;

    if (total < 2) {
      return;
    }

    this.activeIndex.update(index =>
      (index - 1 + total) % total
    );
  }

  goTo(index: number): void {

    if (
      index >= 0 &&
      index < this.banners().length
    ) {

      this.activeIndex.set(index);
    }
  }

  toggleAutoplay(): void {

    this.manuallyPaused.update(value => !value);
  }

  private startAutoplay(): void {

    this.stopAutoplay();

    this.timer = setInterval(() => {

      if (
        !this.paused() &&
        !document.hidden
      ) {

        this.next();
      }

    }, Math.max(1000, this.interval()));
  }

  private stopAutoplay(): void {

    if (this.timer !== null) {

      clearInterval(this.timer);

      this.timer = null;
    }
  }

  onFocusOut(event: FocusEvent): void {

    const container =
      event.currentTarget as HTMLElement;

    const nextTarget =
      event.relatedTarget as Node | null;

    if (!container.contains(nextTarget)) {

      this.focused.set(false);
    }
  }

  onTouchStart(event: TouchEvent): void {

    this.touchStartX =
      event.changedTouches[0]?.clientX ?? null;

    this.touchStartY =
      event.changedTouches[0]?.clientY ?? null;
  }

  onTouchEnd(event: TouchEvent): void {

    if (
      this.touchStartX === null ||
      this.touchStartY === null
    ) {
      return;
    }

    const touch = event.changedTouches[0];

    if (!touch) {
      this.resetTouch();
      return;
    }

    const deltaX =
      this.touchStartX - touch.clientX;

    const deltaY =
      this.touchStartY - touch.clientY;

    if (
      Math.abs(deltaX) > 50 &&
      Math.abs(deltaX) > Math.abs(deltaY)
    ) {

      if (deltaX > 0) {

        this.next();

      } else {

        this.previous();
      }
    }

    this.resetTouch();
  }

  resetTouch(): void {

    this.touchStartX = null;
    this.touchStartY = null;
  }
}