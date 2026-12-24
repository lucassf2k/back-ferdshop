import { GetDashboardStatisticsUseCase } from '../../../../application/use-case/implementations/dashboard/get-dashboard-statistics-use-case';
import { prismaSalesStatisticsRepositories } from '../../../repositories/prisma/prisma-sales-statistics-repositories';
import { GetDashboardStatisticsController } from '../../controllers/dashboard/get-dashboard-statistics-controller';
import { DashboardRouter } from './dashboard-router';

const getDashboradStatisticsUseCase = new GetDashboardStatisticsUseCase(
  prismaSalesStatisticsRepositories,
);
const getDashboardStatisticsController = new GetDashboardStatisticsController(
  getDashboradStatisticsUseCase,
);

export const dashboardRouter = new DashboardRouter(
  getDashboardStatisticsController,
);
