import type { DeliveryOptionEnum } from '../../domain/enums/order';
import type { OrderStatusEnum } from '../../domain/enums/order-status-enum';
import type {
  PaymentProviderEnum,
  PaymentStatusEnum,
  PaymentMethodEnum,
} from '../../domain/enums/payment';
import type { Order } from '../../domain/order';
import type { PaginationOptions } from './common-types';

type OrderItemModel = {
  id: string;
  quantity: number;
  unitPrice: number;
  productId: string;
};

type PaymentModel = {
  id: string;
  amount: number;
  orderId: string;
  method: PaymentMethodEnum;
  status: PaymentStatusEnum;
  provider: PaymentProviderEnum | null;
  providerId: string | null;
  paidAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type OrderModel = {
  id: string;
  customerName: string;
  customerPhone: string;
  deliveryOption: string;
  withoutAddressNumber: boolean;
  addressNumber: string | null;
  complement: string | null;
  reference: string | null;
  notes: string | null;
  needChange: boolean;
  changeFor: number | null;
  sendWhastsapp: boolean;
  scheduleOrder: boolean;
  scheduleDate: Date | null;
  totalPrice: number;
  status: OrderStatusEnum;
  deliveryAddress: string | null;
  latitude: number | null;
  longitude: number | null;
  orderItems: OrderItemModel[];
  payment: PaymentModel | null;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
};

export type OrderModelWithProducts = Omit<OrderModel, 'orderItems'> & {
  orderItems: {
    id: string;
    quantity: number;
    unitPrice: number;
    product: {
      id: string;
      name: string;
      price: number;
      stock: number;
      imageUrl: string;
      description: string | null;
    };
  }[];
};

export type BestSellerProduct = {
  productId: string;
  totalSold: number;
};

export interface OrderRepositories {
  save(data: Order): Promise<OrderModel>;
  getOfId(id: string): Promise<OrderModelWithProducts | undefined>;
  getAll(
    options: PaginationOptions,
  ): Promise<{ orders: OrderModel[]; total: number }>;
  softDelete(id: string): Promise<OrderModel | undefined>;
  undelete(id: string): Promise<OrderModel | undefined>;
  getOfStatus(
    status: OrderStatusEnum,
    options: PaginationOptions,
  ): Promise<OrderModel[]>;
  getOfUserId(userId: string): Promise<OrderModelWithProducts[]>;
  getBestSellersProductsIds(limit: number): Promise<Array<BestSellerProduct>>;
  updateOrderStatus(id: string, status: OrderStatusEnum): Promise<string>;
  updatePaymentStatus(id: string, status: PaymentStatusEnum): Promise<string>;
  updateDeliveryOption(id: string, status: DeliveryOptionEnum): Promise<string>;
  updatePaymentMethod(id: string, method: PaymentMethodEnum): Promise<string>;
  getAllPhonesOfUsers(): Promise<{ phones: Set<string> }>;
  getOfCustomerPhone(phone: string): Promise<OrderModelWithProducts[]>;
}
