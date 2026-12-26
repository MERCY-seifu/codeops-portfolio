import { Inject, Injectable } from '@nestjs/common';
import Handlebars from 'handlebars';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PinoLogger } from 'nestjs-pino';
import type { RestaurantRepository } from '../restaurants/restaurant.repository';
import { RESTAURANT_REPOSITORY } from '../restaurants/restaurant.repository';
import type { Order } from '../orders/order.types';
import { formatEtb } from '../common/format-etb';
import { MAILER, SENT_NOTIFICATIONS } from './notification.tokens';
import type { MailerService, SendMailInput } from './mail.types';
import type { SentNotificationsStore } from './sent-notifications.store';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly logger: PinoLogger,
    @Inject(MAILER) private readonly mailer: MailerService,
    @Inject(SENT_NOTIFICATIONS)
    private readonly sent: SentNotificationsStore,
    @Inject(RESTAURANT_REPOSITORY)
    private readonly restaurants: RestaurantRepository,
  ) {}

  orderPlaced(order: Order): void {
    if (!order.email) return;
    const key = `order-confirmed:${order.id}`;
    if (!this.sent.reserve(key)) return;
    const input = this.composeOrderConfirmation(order);
    void this.send(key, input);
  }

  orderStatusChanged(order: Order): void {
    if (!order.email) return;
    const key = `order-status:${order.id}:${order.status}`;
    if (!this.sent.reserve(key)) return;
    const restaurant = this.restaurants.byId(order.restaurantId);
    const input: SendMailInput = {
      to: order.email,
      subject: `Your ${restaurant?.name ?? 'Addis Eats'} order is now ${order.status.replaceAll('_', ' ').toLowerCase()}`,
      html: this.renderTemplate('order-status', {
        customer: order.customerName,
        restaurantName: restaurant?.name ?? 'Addis Eats',
        status: order.status.replaceAll('_', ' ').toLowerCase(),
        id: order.id,
        appUrl: process.env.APP_URL ?? 'http://localhost:3000',
      }),
      text: this.renderTemplate('order-status.txt', {
        customer: order.customerName,
        restaurantName: restaurant?.name ?? 'Addis Eats',
        status: order.status.replaceAll('_', ' ').toLowerCase(),
        id: order.id,
        appUrl: process.env.APP_URL ?? 'http://localhost:3000',
      }),
      idempotencyKey: key,
    };
    void this.send(key, input);
  }

  private composeOrderConfirmation(order: Order): SendMailInput {
    if (!order.email) throw new Error('Order owner email is missing');
    const restaurant = this.restaurants.byId(order.restaurantId);
    const restaurantName = restaurant?.name ?? 'Addis Eats';
    const data = {
      customer: order.customerName,
      restaurantName,
      lines: order.items,
      totalSantim: order.totalSantim,
      area: restaurant?.area ?? 'Addis Ababa',
      id: order.id,
      appUrl: process.env.APP_URL ?? 'http://localhost:3000',
    };

    return {
      to: order.email,
      subject: `Your ${restaurantName} order is confirmed - ${formatEtb(order.totalSantim)}`,
      html: this.renderTemplate('order-confirmed', data),
      text: this.renderTemplate('order-confirmed.txt', data),
      idempotencyKey: `order-confirmed:${order.id}`,
    };
  }

  private renderTemplate(name: string, data: Record<string, unknown>): string {
    const templateName = name.endsWith('.txt') ? name : `${name}.hbs`;
    const candidates = [
      join(process.cwd(), 'src', 'templates', templateName),
      join(process.cwd(), 'dist', 'templates', templateName),
      join(process.cwd(), 'templates', templateName),
    ];
    const templatePath = candidates.find((path) =>
      require('node:fs').existsSync(path),
    );
    if (!templatePath) {
      throw new Error(`Email template not found: ${templateName}`);
    }

    Handlebars.registerHelper('formatEtb', (santim: number) =>
      formatEtb(santim),
    );
    const source = readFileSync(templatePath, 'utf8');
    return Handlebars.compile(source, { noEscape: false })(data);
  }

  private async send(key: string, input: SendMailInput): Promise<void> {
    try {
      await this.mailer.send(input);
      this.sent.record(key);
    } catch (error) {
      this.sent.release(key);
      this.logger.error(
        {
          orderKey: key,
          error: error instanceof Error ? error.message : String(error),
        },
        'transactional email send failed',
      );
    }
  }
}
