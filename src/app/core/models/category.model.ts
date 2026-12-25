export interface Category {
  readonly id: number;
  readonly name: string;
  readonly slug: string;

  readonly image?: string;
  readonly displayName?: string;

  readonly children?: readonly Category[];
}

export interface CategoryColumn {
  readonly title: string;
  readonly items: readonly Category[];
}