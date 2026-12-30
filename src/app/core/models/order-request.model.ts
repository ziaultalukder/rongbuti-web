// Matches the existing backend Order API request body exactly.
export interface OrderDetailRequest {
  readonly createdBy: string;
  readonly createDate: string;
  readonly updateBy: string;
  readonly updateDate: string;
  readonly index: number;
  readonly id: number;
  readonly orderId: number;
  readonly size: string;
  readonly color: string;
  readonly quantity: number;
  readonly price: number;
  readonly totalPrice: number;
  readonly productVariantsId: number;
  readonly productId: number;
}

export interface OrderRequest {
  readonly id: number;
  readonly customerId: number;
  readonly customerAddressId: number;
  readonly orderTypeId: number;
  readonly invoice: string;
  readonly paymentStatusId: number;
  readonly paymentMethodId: number;
  readonly deliveryStatusId: number;
  readonly orderDate: string;
  readonly totalAmount: number;
  readonly discountTaka: number;
  readonly discountPercentage: number;
  readonly vatAmount: number;
  readonly couponCode: string;
  readonly couponAmount: number;
  readonly voucherCode: string;
  readonly voucherAmount: number;
  readonly finalDiscountAmount: number;
  readonly deliveryCharge: number;
  readonly remarks: string;
  readonly referenceBy: string;
  readonly orderDetails: readonly OrderDetailRequest[];
}
