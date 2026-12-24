import type { DeliveryOptionEnum } from '../../domain/enums/order';
import type {
  PaymentMethodEnum,
  PaymentStatusEnum,
} from '../../domain/enums/payment';

export type SalesOfMonth = {
  total: number;
  quantity: number;
};

export type SalesOfCategory = {
  categoryId: string;
  categoryName: string;
  total: number;
  quantity: number;
};

export type OrdersCanceled = {
  id: string;
  total: number;
  createdAt: Date;
  customer: {
    name: string;
    phone: string;
  };
  payment: {
    method: PaymentMethodEnum;
    status: PaymentStatusEnum;
  } | null;
  delivery: {
    option: DeliveryOptionEnum;
    address: string | null;
  };
  notes: string | null;
  items: {
    id: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
    product: {
      id: string;
      name: string;
      category: string;
    };
  }[];
};

export interface SalesStatisticsRepositories {
  getTotalSales(): Promise<number>;
  getTotalSalesProducts(): Promise<number>;
  getSalesOfMonth(month: number, year: number): Promise<SalesOfMonth>;
  getSalesOfCategory(): Promise<SalesOfCategory[]>;
  getOrdersCanceled(): Promise<OrdersCanceled[]>;
}
