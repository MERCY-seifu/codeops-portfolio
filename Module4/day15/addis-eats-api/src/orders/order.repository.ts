import { Injectable } from '@nestjs/common';
import type { Order } from './order.types';

export const ORDER_REPOSITORY = 'ORDER_REPOSITORY';

export interface OrderRepository {
  all(): Order[];
  byId(id: number): Order | undefined;
  save(order: Order): Order;
  remove(id: number): boolean;
}

@Injectable()
export class InMemoryOrderRepository implements OrderRepository {
  private readonly rows = new Map<number, Order>();

  all(): Order[] {
    return [...this.rows.values()];
  }

  byId(id: number): Order | undefined {
    return this.rows.get(id);
  }

  save(order: Order): Order {
    this.rows.set(order.id, order);
    return order;
  }

  remove(id: number): boolean {
    return this.rows.delete(id);
  }
}
