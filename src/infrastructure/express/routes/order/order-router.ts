import { Router } from 'express';
import { asyncRouteHandler } from '../async-route';
import type { CreateOrderController } from '../../controllers/order/create-order-controller';
import type { GetAllOrdersController } from '../../controllers/order/get-all-orders-controller';
import type { GetAllOrdersOfUserIdController } from '../../controllers/order/get-all-orders-of-user-id-controller';
import type { GetOrderOfIdController } from '../../controllers/order/get-order-of-id-controller';
import type { DeleteOrderOfIdController } from '../../controllers/order/delete-order-of-id-controller';
import type { UndeleteOrderOfIdController } from '../../controllers/order/undelete-order-of-id-controller';
import { allowRoles, authMiddleware } from '../../middlewares/authentication';
import { UserRole } from '../../../../domain/enums/user-role';
import type { UpdateOrderStatusController } from '../../controllers/order/update-order-status-controller';
import type { UpdateDeliveryOptionController } from '../../controllers/order/update-delivery-option-controller';
import type { SearchOrdersController } from '../../controllers/order/search-order-controller';

export class OrderRouter {
  readonly router = Router();

  constructor(
    private readonly createOrderController: CreateOrderController,
    private readonly getAllOrdersController: GetAllOrdersController,
    private readonly getOrderOfIdController: GetOrderOfIdController,
    private readonly getAllOrdersOfUserIdController: GetAllOrdersOfUserIdController,
    private readonly deleteOrderOfIdController: DeleteOrderOfIdController,
    private readonly undeleteOrderOfIdController: UndeleteOrderOfIdController,
    private readonly updateOrderStatusController: UpdateOrderStatusController,
    private readonly updateDeliveryOptionController: UpdateDeliveryOptionController,
    private readonly searchOrderController: SearchOrdersController,
  ) {
    this.run();
  }

  private run() {
    this.router.post(
      '/',
      authMiddleware,
      allowRoles(UserRole.ADMIN, UserRole.CUSTOMER),
      asyncRouteHandler(async (request, response) => {
        await this.createOrderController.handle(request, response);
      }),
    );

    this.router.get(
      '/search',
      // authMiddleware,
      // allowRoles(UserRole.ADMIN, UserRole.CUSTOMER),
      asyncRouteHandler(async (request, response) => {
        await this.searchOrderController.handle(request, response);
      }),
    );

    this.router.get(
      '/:id',
      asyncRouteHandler(async (request, response) => {
        await this.getOrderOfIdController.handle(request, response);
      }),
    );

    this.router.delete(
      '/:id',
      authMiddleware,
      allowRoles(UserRole.ADMIN),
      asyncRouteHandler(async (request, response) => {
        await this.deleteOrderOfIdController.handle(request, response);
      }),
    );

    this.router.patch(
      '/:id/restore',
      authMiddleware,
      allowRoles(UserRole.ADMIN),
      asyncRouteHandler(async (request, response) => {
        await this.undeleteOrderOfIdController.handle(request, response);
      }),
    );

    this.router.get(
      '/:id/user',
      authMiddleware,
      allowRoles(UserRole.CUSTOMER),
      asyncRouteHandler(async (request, response) => {
        await this.getAllOrdersOfUserIdController.handle(request, response);
      }),
    );

    this.router.patch(
      '/:id/status',
      authMiddleware,
      allowRoles(UserRole.ADMIN),
      asyncRouteHandler(async (request, response) => {
        await this.updateOrderStatusController.handle(request, response);
      }),
    );

    this.router.patch(
      '/:id/delivery/option',
      authMiddleware,
      allowRoles(UserRole.ADMIN),
      asyncRouteHandler(async (request, response) => {
        await this.updateDeliveryOptionController.handle(request, response);
      }),
    );

    this.router.get(
      '/',
      asyncRouteHandler(async (request, response) => {
        await this.getAllOrdersController.handle(request, response);
      }),
    );
  }
}
