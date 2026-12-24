import { Router } from 'express';
import { asyncRouteHandler } from '../async-route';
import type { GetDashboardStatisticsController } from '../../controllers/dashboard/get-dashboard-statistics-controller';
import { allowRoles, authMiddleware } from '../../middlewares/authentication';
import { UserRole } from '../../../../domain/enums/user-role';

export class DashboardRouter {
  readonly router = Router();

  constructor(
    private readonly getDashboardStatisticsController: GetDashboardStatisticsController,
  ) {
    this.run();
  }

  private run() {
    this.router.get(
      '/',
      authMiddleware,
      allowRoles(UserRole.ADMIN),
      asyncRouteHandler(async (request, response) => {
        await this.getDashboardStatisticsController.handle(request, response);
      }),
    );
  }
}
