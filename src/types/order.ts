export interface Order {
  id: string;
  serial: number;
  customerName: string;
  phone: string;
  product: string;
  amount: number;
  isPaid: boolean;
  isDelivered: boolean;
  createdAt: string;
  dateKey: string;
  note?: string;
}

export interface OrderInput {
  customerName: string;
  phone: string;
  product: string;
  amount: number;
  isPaid: boolean;
  isDelivered: boolean;
  note?: string;
}

export type NavTab = 'today' | 'all' | 'due';

export type StatusFilter =
  | 'all'
  | 'unpaid'
  | 'paid'
  | 'undelivered'
  | 'delivered';
