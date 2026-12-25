import type {
    IconName
} from '../../shared/components/icon/icon';

export interface FooterLink {
    readonly label: string;
    readonly route: string;
}

export interface FooterLinkGroup {
    readonly title: string;
    readonly links: readonly FooterLink[];
}

export interface FooterSocialLink {
    readonly name: string;
    readonly icon: IconName;
    readonly url: string;
}

export interface FooterContact {
    readonly icon: IconName;
    readonly label: string;
    readonly value: string;
    readonly href?: string;
}

export interface FooterPaymentMethod {
    readonly name: string;
    readonly image?: string;
}

export interface FooterConfig {
    readonly brandName: string;
    readonly tagline: string;
    readonly description: string;

    readonly linkGroups:
    readonly FooterLinkGroup[];

    readonly socialLinks:
    readonly FooterSocialLink[];

    readonly contacts:
    readonly FooterContact[];

    readonly paymentMethods:
    readonly FooterPaymentMethod[];
}