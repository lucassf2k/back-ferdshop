import type { BaseApiError } from '../../../../common/api-erros/base-api-error.js';
import {
  eitherUtils,
  type Either,
} from '../../../../common/api-erros/either-error.js';
import type { SalesStatisticsRepositories } from '../../../repositories/sales-statistics-repositories.js';
import type { GetDashboardStatisticsUseCaseProtocol } from '../../protocols/dashboard/get-dashboard-statistics-use-case-protocol.js';

export class GetDashboardStatisticsUseCase
  implements GetDashboardStatisticsUseCaseProtocol.Interface
{
  constructor(
    private readonly salesStatisticRepositories: SalesStatisticsRepositories,
  ) {}

  async execute(
    input: GetDashboardStatisticsUseCaseProtocol.Input,
  ): Promise<
    Either<BaseApiError, GetDashboardStatisticsUseCaseProtocol.Output>
  > {
    const [
      totalSales,
      totalSalesProducts,
      salesOfCategory,
      ordersCanceled,
      salesOfMonth,
    ] = await Promise.all([
      this.salesStatisticRepositories.getTotalSales(),
      this.salesStatisticRepositories.getTotalSalesProducts(),
      this.salesStatisticRepositories.getSalesOfCategory(),
      this.salesStatisticRepositories.getOrdersCanceled(),
      this.salesStatisticRepositories.getSalesOfMonth(input.year, input.month),
    ]);
    return eitherUtils.right({
      totalSales,
      totalSalesProducts,
      salesOfCategory,
      ordersCanceled,
      salesOfMonth,
    });
  }
}
