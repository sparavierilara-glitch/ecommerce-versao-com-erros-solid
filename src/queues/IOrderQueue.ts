
export interface IOrderQueue {
  publish(order: {
    customer: string;
    orderId: number;
    totalAmount: number;
    productsDetails: any[];
  }): Promise<void>;
}
