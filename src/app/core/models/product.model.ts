export interface Product {
  readonly id: number;
  readonly name: string;
  readonly slug: string;
  readonly price: number;
  readonly image: string;
  readonly stock: number;
  readonly originalPrice?: number;
  readonly description?: string;
  readonly categoryId?: number;
}

export interface ProductVariant {
  readonly size?: string;
  readonly color?: string;
}