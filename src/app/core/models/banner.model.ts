export interface HeroBanner {
  readonly id: number;
  readonly subtitle: string;
  readonly title: string;
  readonly description: string;
  readonly buttonText: string;
  readonly route: string;
  readonly desktopImage: string;
  readonly mobileImage?: string;
  readonly backgroundColor: string;
  readonly textColor: string;
}

export interface PromotionalBanner {
  readonly id: number;
  readonly subtitle: string;
  readonly title: string;
  readonly buttonText: string;
  readonly route: string;
  readonly image: string;
  readonly backgroundColor: string;
  readonly textColor: string;
}