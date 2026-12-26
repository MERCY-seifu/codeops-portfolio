export const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PREPARING',
  'ON_THE_WAY',
  'DELIVERED',
  'CANCELLED',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface OrderItem {
  dishId: number;
  name: string;
  quantity: number;
  unitPriceSantim: number;
  lineTotalSantim: number;
}

export interface Order {
  id: number;
  customerName: string;
  email?: string;
  restaurantId: number;
  phone?: string;
  isScheduled?: boolean;
  scheduledFor?: Date;
  items: OrderItem[];
  totalSantim: number;
  status: OrderStatus;
}
