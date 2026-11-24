import type { Request, Response } from 'express';
import type { SearchOrderUseCaseProtocol } from '../../../../application/use-case/protocols/order/search-order-use-case-protocol';
import z from 'zod';
import { HttpResponse } from '../../../../application/response';

const zodRequestParamsValidation = z.discriminatedUnion('search', [
  z.object({
    search: z.literal('goid'),
    id: z.string().min(1, 'id must be uuid and required'),
  }),
  z.object({
    search: z.literal('gouid'),
    userId: z.string().min(1, 'user id must be uuid and required'),
  }),
  z.object({
    search: z.literal('goph'),
    phone: z.string().min(1, 'Phone is required'),
  }),
]);

export class SearchOrdersController {
  constructor(
    private readonly searchOrderUseCase: SearchOrderUseCaseProtocol.Interface,
  ) {}

  async handle(request: Request, response: Response): Promise<Response> {
    const input = zodRequestParamsValidation.parse(request.query);
    const result = await this.searchOrderUseCase.execute(input);
    if (result.isLeft()) throw result.value;
    const httpResponse = HttpResponse.ok(result.value);
    return response.status(200).json(httpResponse);
  }
}
