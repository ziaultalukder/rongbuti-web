import {
  Product,
  ProductVariant
} from './product.model';

export interface CartItem {
  readonly key: string;
  readonly product: Product;
  readonly variant: ProductVariant;
  readonly quantity: number;
}

export interface CartSummary {
  readonly itemCount: number;
  readonly subtotal: number;
}

export interface CartStorage {
  readonly version: 1;
  readonly items: readonly CartItem[];
}