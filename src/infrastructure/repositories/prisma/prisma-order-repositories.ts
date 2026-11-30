import type { PaginationOptions } from '../../../application/repositories/common-types';
import type {
  BestSellerProduct,
  OrderModel,
  OrderModelWithProducts,
  OrderRepositories,
} from '../../../application/repositories/order-repositories';
import { HttpResponse } from '../../../application/response';
import { ConflictApiError } from '../../../common/api-erros';
import type { DeliveryOptionEnum } from '../../../domain/enums/order';
import { OrderStatusEnum } from '../../../domain/enums/order-status-enum';
import type {
  PaymentMethodEnum,
  PaymentStatusEnum,
} from '../../../domain/enums/payment';
import { Order } from '../../../domain/order';
import { prisma } from '../../database/prisma';
import { orderMapper } from './mappers/order-mapper';

class PrismaOrderRepositories implements OrderRepositories {
  async save(data: Order): Promise<OrderModel> {
    const newOrder = await prisma.$transaction(async (tx) => {
      const requestedQuantities = new Map<string, number>();
      for (const item of data.props.orderItems) {
        const currentQuantity =
          requestedQuantities.get(item.props.productId) ?? 0;
        requestedQuantities.set(
          item.props.productId,
          currentQuantity + item.props.quantity,
        );
      }
      for (const [productId, quantity] of requestedQuantities) {
        const result = await tx.product.updateMany({
          where: {
            id: productId,
            stock: {
              gte: quantity,
            },
          },
          data: {
            stock: {
              decrement: quantity,
            },
          },
        });
        if (result.count !== 1) {
          throw new ConflictApiError(
            HttpResponse.error(
              'INSUFFICIENT_STOCK',
              'insufficient stock error',
            ),
          );
        }
      }
      return tx.order.create({
        data: orderMapper.toSavePrisma(data),
        include: {
          items: true,
          payment: true,
        },
      });
    });
    return orderMapper.toOrderModel(newOrder);
  }
  async getOfId(id: string): Promise<OrderModelWithProducts | undefined> {
    const order = await prisma.order.findUnique({
      where: {
        id,
        AND: {
          isDeleted: false,
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        payment: true,
      },
    });
    if (!order) return undefined;
    return orderMapper.toOrderModelWithProducts(order);
  }
  async getAll(
    option: PaginationOptions,
  ): Promise<{ orders: OrderModel[]; total: number }> {
    const allOrdersPromise = prisma.order.findMany({
      where: {
        isDeleted: false,
      },
      orderBy: {
        createdAt: 'desc',
      },
      skip: option.skip,
      take: option.take,
      include: {
        items: true,
        payment: true,
      },
    });
    const getOrdersCountPromise = prisma.order.count({
      where: {
        isDeleted: false,
      },
    });
    const [allOrders, total] = await Promise.all([
      allOrdersPromise,
      getOrdersCountPromise,
    ]);
    if (allOrders.length === 0) return { orders: [], total: 0 };
    return {
      orders: allOrders.map(orderMapper.toOrderModel),
      total,
    };
  }
  async softDelete(id: string): Promise<OrderModel | undefined> {
    const order = await prisma.order.update({
      where: {
        id,
        AND: {
          isDeleted: false,
        },
      },
      data: orderMapper.toSoftDeletePrisma(),
      include: {
        items: true,
        payment: true,
      },
    });
    if (!order) return undefined;
    return orderMapper.toOrderModel(order);
  }

  async undelete(id: string): Promise<OrderModel | undefined> {
    const order = await prisma.order.update({
      where: {
        id,
      },
      data: orderMapper.toUndeletePrisma(),
      include: {
        items: true,
        payment: true,
      },
    });
    if (!order) return undefined;
    return orderMapper.toOrderModel(order);
  }

  async getOfStatus(
    status: OrderStatusEnum,
    option: PaginationOptions,
  ): Promise<OrderModel[]> {
    const allOrders = await prisma.order.findMany({
      where: {
        status,
        isDeleted: false,
      },
      skip: option.skip,
      take: option.take,
      include: {
        items: true,
        payment: true,
      },
    });
    if (allOrders.length === 0) return [];
    return allOrders.map(orderMapper.toOrderModel);
  }

  async getOfUserId(userId: string): Promise<OrderModelWithProducts[]> {
    const orders = await prisma.order.findMany({
      where: {
        userId,
        AND: {
          isDeleted: false,
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        payment: true,
      },
    });
    if (orders.length === 0) return [];
    return orders.map(orderMapper.toOrderModelWithProducts);
  }

  async getBestSellersProductsIds(
    limit: number,
  ): Promise<Array<BestSellerProduct>> {
    const bestSellers = await prisma.orderItem.groupBy({
      by: ['productId'],
      where: {
        isDeleted: false,
      },
      _sum: {
        quantity: true,
      },
      orderBy: {
        _sum: {
          quantity: 'desc',
        },
      },
      take: limit,
    });
    if (bestSellers.length === 0) return [];
    return bestSellers.map(orderMapper.toBestSellerProduct);
  }

  async updateOrderStatus(
    id: string,
    status: OrderStatusEnum,
  ): Promise<string> {
    const order = await prisma.order.update({
      where: {
        id,
        AND: {
          isDeleted: false,
        },
      },
      data: {
        status,
      },
    });
    if (!order) return '';
    return order.id;
  }

  async updatePaymentStatus(
    id: string,
    status: PaymentStatusEnum,
  ): Promise<string> {
    const payment = await prisma.payment.update({
      where: {
        orderId: id,
      },
      data: {
        status,
      },
    });
    if (!payment) return '';
    return payment.id;
  }

  async updateDeliveryOption(
    id: string,
    status: DeliveryOptionEnum,
  ): Promise<string> {
    const order = await prisma.order.update({
      where: {
        id,
        AND: {
          isDeleted: false,
        },
      },
      data: {
        deliveryOption: status,
      },
    });
    if (!order) return '';
    return order.id;
  }

  async updatePaymentMethod(
    id: string,
    method: PaymentMethodEnum,
  ): Promise<string> {
    const payment = await prisma.payment.update({
      where: {
        orderId: id,
      },
      data: {
        method,
      },
    });
    if (!payment) return '';
    return payment.id;
  }

  async getAllPhonesOfUsers(): Promise<{ phones: Set<string> }> {
    const orders = await prisma.orderItem.findMany({
      where: {
        isDeleted: false,
      },
      select: {
        order: {
          select: {
            customerPhone: true,
          },
        },
      },
    });
    const phones = new Set<string>();
    for (const order of orders) phones.add(order.order.customerPhone);
    return { phones };
  }

  async getOfCustomerPhone(phone: string): Promise<OrderModelWithProducts[]> {
    const orders = await prisma.order.findMany({
      where: {
        customerPhone: phone,
        AND: {
          isDeleted: false,
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        payment: true,
      },
    });
    if (orders.length === 0) return [];
    return orders.map(orderMapper.toOrderModelWithProducts);
  }
}

export const prismaOrderRepositories = new PrismaOrderRepositories();
