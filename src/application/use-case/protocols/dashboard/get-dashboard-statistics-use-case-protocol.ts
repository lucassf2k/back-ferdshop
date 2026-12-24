import type { BaseApiError } from '../../../../common/api-erros/base-api-error';
import type { Either } from '../../../../common/api-erros/either-error';
import type {
  OrdersCanceled,
  SalesOfCategory,
  SalesOfMonth,
} from '../../../repositories/sales-statistics-repositories';

export namespace GetDashboardStatisticsUseCaseProtocol {
  export type Input = {
    month: number;
    year: number;
  };
  export type Output = {
    totalSales: number;
    totalSalesProducts: number;
    salesOfMonth: SalesOfMonth;
    salesOfCategory: SalesOfCategory[];
    ordersCanceled: OrdersCanceled[];
  };
  export interface Interface {
    execute(
      input: GetDashboardStatisticsUseCaseProtocol.Input,
    ): Promise<
      Either<BaseApiError, GetDashboardStatisticsUseCaseProtocol.Output>
    >;
  }
}
