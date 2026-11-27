
import { injectable } from 'inversify';
import { createClient } from 'redis';
import { IOrderQueue } from './IOrderQueue';

@injectable()
export class RedisOrderQueue implements IOrderQueue {
  private client = createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379'
  });

  private queueName = 'orders:email';

  async publish(order: {
    customer: string;
    orderId: number;
    totalAmount: number;
    productsDetails: any[];
  }): Promise<void> {
    if (!this.client.isOpen) {
      await this.client.connect();
    }

    await this.client.lPush(
      this.queueName,
      JSON.stringify(order)
    );
  }
}
