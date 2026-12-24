import type { Request, Response } from 'express';
import type { GetDashboardStatisticsUseCaseProtocol } from '../../../../application/use-case/protocols/dashboard/get-dashboard-statistics-use-case-protocol';
import z from 'zod';
import { HttpResponse } from '../../../../application/response';
import { StatusCodeEnum } from '../../../../common/status-code-enum';

const zodGetDashboardStatisticsParams = z.object({
  month: z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .pipe(z.number().int().min(1).max(12)),

  year: z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .pipe(z.number().int().min(2000).max(9999)),
});

export class GetDashboardStatisticsController {
  constructor(
    private readonly getDashboardStatisticsUseCase: GetDashboardStatisticsUseCaseProtocol.Interface,
  ) {}

  async handle(request: Request, response: Response): Promise<Response> {
    const input = zodGetDashboardStatisticsParams.parse(request.query);
    const result = await this.getDashboardStatisticsUseCase.execute(input);
    if (result.isLeft()) throw result.value;
    const httpResponse = HttpResponse.ok(result.value);
    return response.status(StatusCodeEnum.OK).json(httpResponse);
  }
}
