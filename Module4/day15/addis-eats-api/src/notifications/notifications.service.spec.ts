import { PinoLogger } from 'nestjs-pino';
import type { Order } from '../orders/order.types';
import type { RestaurantRepository } from '../restaurants/restaurant.repository';
import type { MailerService, SendMailInput } from './mail.types';
import { NotificationsService } from './notifications.service';
import { InMemorySentNotificationsStore } from './sent-notifications.store';

describe('NotificationsService', () => {
  const order: Order = {
    id: 4821,
    customerName: 'Almaz',
    email: 'almaz@example.et',
    restaurantId: 1,
    items: [
      {
        dishId: 1,
        name: 'Doro Wat',
        quantity: 2,
        unitPriceSantim: 32000,
        lineTotalSantim: 64000,
      },
    ],
    totalSantim: 64000,
    status: 'PENDING',
  };

  const restaurants = {
    byId: () => ({ id: 1, name: 'Yod Abyssinia', area: 'Bole', isOpen: true }),
  } as unknown as RestaurantRepository;

  const logger = {
    error: jest.fn(),
  } as unknown as PinoLogger;

  it('sends an order confirmation only once for the same idempotency key', async () => {
    const sends: SendMailInput[] = [];
    const mailer: MailerService = {
      send: async (input) => {
        sends.push(input);
      },
    };
    const sent = new InMemorySentNotificationsStore();
    const notifications = new NotificationsService(
      logger,
      mailer,
      sent,
      restaurants,
    );

    notifications.orderPlaced(order);
    notifications.orderPlaced(order);
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(sends).toHaveLength(1);
    expect(sends[0].subject).toContain('Yod Abyssinia');
    expect(sends[0].subject).toContain('640.00 ETB');
    expect(sends[0].text).toContain('Order #4821');
    expect(sends[0].html).toContain('Track this order');
  });

  it('does not fail its caller when the mail provider throws', async () => {
    const mailer: MailerService = {
      send: async () => {
        throw new Error('provider outage');
      },
    };
    const sent = new InMemorySentNotificationsStore();
    const notifications = new NotificationsService(
      logger,
      mailer,
      sent,
      restaurants,
    );

    expect(() => notifications.orderPlaced(order)).not.toThrow();
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(logger.error).toHaveBeenCalled();
  });
});
