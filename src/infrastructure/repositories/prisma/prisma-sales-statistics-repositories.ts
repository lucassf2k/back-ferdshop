import type {
  OrdersCanceled,
  SalesOfCategory,
  SalesOfMonth,
  SalesStatisticsRepositories,
} from '../../../application/repositories/sales-statistics-repositories';
import { Order } from '../../../domain/order';
import { Payment } from '../../../domain/payment';
import { prisma } from '../../database/prisma';

class PrismaSalesStatisticsRepositories implements SalesStatisticsRepositories {
  async getTotalSales(): Promise<number> {
    const result = await prisma.order.aggregate({
      where: {
        isDeleted: false,
        payment: {
          is: {
            status: 'PAID',
          },
        },
      },
      _sum: {
        totalPrice: true,
      },
    });
    return result._sum.totalPrice?.toNumber() ?? 0;
  }

  async getTotalSalesProducts(): Promise<number> {
    const result = await prisma.orderItem.aggregate({
      where: {
        isDeleted: false,
        order: {
          isDeleted: false,
          payment: {
            is: {
              status: 'PAID',
            },
          },
        },
      },
      _sum: {
        quantity: true,
      },
    });
    return result._sum.quantity ?? 0;
  }

  async getSalesOfMonth(month: number, year: number): Promise<SalesOfMonth> {
    const startDate = new Date(Date.UTC(year, month - 1, 1));
    const endDate = new Date(Date.UTC(year, month, 1));
    const result = await prisma.order.aggregate({
      where: {
        isDeleted: false,
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
        payment: {
          is: {
            status: 'PAID',
          },
        },
      },
      _sum: {
        totalPrice: true,
      },
      _count: {
        id: true,
      },
    });
    return {
      total: result._sum.totalPrice?.toNumber() ?? 0,
      quantity: result._count.id,
    };
  }

  async getSalesOfCategory(): Promise<SalesOfCategory[]> {
    const orderItems = await prisma.orderItem.findMany({
      where: {
        isDeleted: false,
        order: {
          isDeleted: false,
          payment: {
            is: {
              status: 'PAID',
            },
          },
        },
        product: {
          isDeleted: false,
          category: {
            isDeleted: false,
          },
        },
      },
      select: {
        quantity: true,
        unitPrice: true,
        product: {
          select: {
            category: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });
    const categories = new Map<string, SalesOfCategory>();
    for (const item of orderItems) {
      const category = item.product.category;
      const current = categories.get(category.id) ?? {
        categoryId: category.id,
        categoryName: category.name,
        total: 0,
        quantity: 0,
      };
      current.total += item.unitPrice.toNumber() * item.quantity;
      current.quantity += item.quantity;
      categories.set(category.id, current);
    }
    return Array.from(categories.values());
  }

  async getOrdersCanceled(): Promise<OrdersCanceled[]> {
    const orders = await prisma.order.findMany({
      where: {
        status: 'CANCELED',
        isDeleted: false,
      },
      select: {
        id: true,
        totalPrice: true,
        createdAt: true,
        customerName: true,
        customerPhone: true,
        deliveryOption: true,
        deliveryAddress: true,
        notes: true,
        payment: {
          select: {
            method: true,
            status: true,
          },
        },
        items: {
          where: {
            isDeleted: true,
          },
          select: {
            id: true,
            quantity: true,
            unitPrice: true,
            product: {
              select: {
                id: true,
                name: true,
                category: {
                  select: {
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });
    return orders.map((order) => ({
      id: order.id,
      total: order.totalPrice.toNumber(),
      createdAt: order.createdAt,
      customer: {
        name: order.customerName,
        phone: order.customerPhone,
      },
      payment: order.payment
        ? {
            method: Payment.getPaymentMethodFromString(order.payment.method),
            status: Payment.getPaymentStatusFromString(order.payment.status),
          }
        : null,
      delivery: {
        option: Order.getDeliveryOptionFromString(order.deliveryOption),
        address: order.deliveryAddress,
      },
      notes: order.notes,
      items: order.items.map((item) => ({
        id: item.id,
        quantity: item.quantity,
        unitPrice: item.unitPrice.toNumber(),
        subtotal: item.unitPrice.toNumber() * item.quantity,

        product: {
          id: item.product.id,
          name: item.product.name,
          category: item.product.category.name,
        },
      })),
    }));
  }
}

export const prismaSalesStatisticsRepositories =
  new PrismaSalesStatisticsRepositories();
