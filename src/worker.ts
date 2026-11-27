
import { createClient } from 'redis';

import { container } from './container/container';
import { TYPES } from './container/types';
import { NotificationService } from './services/NotificationService';

interface OrderEmail {
  customer: string;
  orderId: number;
  totalAmount: number;
  productsDetails: any[];
}

const redis = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

const queueName = 'orders:email';

async function bootstrapWorker() {
  await redis.connect();

  console.log('Worker conectado ao Redis');
  console.log(`Aguardando pedidos na fila: ${queueName}`);

  const notificationService = container.get<NotificationService>(
    TYPES.NotificationService
  );

  while (true) {
    try {
      const result = await redis.brPop(queueName, 0);

      if (!result) {
        continue;
      }

      const order: OrderEmail = JSON.parse(result.element);

      console.log(`Processando e-mail do pedido #${order.orderId}`);

      await notificationService.sendOrderConfirmation(
        order.customer,
        order.orderId,
        order.totalAmount,
        order.productsDetails
      );

      console.log(`E-mail do pedido #${order.orderId} enviado`);
    } catch (error) {
      console.error('Erro ao processar pedido da fila:', error);
    }
  }
}

bootstrapWorker().catch((error) => {
  console.error('Erro ao iniciar worker:', error);
  process.exit(1);
});
