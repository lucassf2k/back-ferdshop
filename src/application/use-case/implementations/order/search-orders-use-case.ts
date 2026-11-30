import { NotFoundApiError } from '../../../../common/api-erros';
import type { BaseApiError } from '../../../../common/api-erros/base-api-error';
import {
  eitherUtils,
  type Either,
} from '../../../../common/api-erros/either-error';
import type { OrderRepositories } from '../../../repositories/order-repositories';
import { HttpResponse } from '../../../response';
import { type SearchOrderUseCaseProtocol } from '../../protocols/order/search-order-use-case-protocol';

type SearchMapper = {
  goid: (
    input: Extract<SearchOrderUseCaseProtocol.Input, { search: 'goid' }>,
  ) => ReturnType<OrderRepositories['getOfId']>;
  gouid: (
    input: Extract<SearchOrderUseCaseProtocol.Input, { search: 'gouid' }>,
  ) => ReturnType<OrderRepositories['getOfUserId']>;
  goph: (
    input: Extract<SearchOrderUseCaseProtocol.Input, { search: 'goph' }>,
  ) => ReturnType<OrderRepositories['getOfCustomerPhone']>;
};

export class SearchOrdersUseCase
  implements SearchOrderUseCaseProtocol.Interface
{
  private searchMapper: Readonly<SearchMapper> = {
    goid: ({ id }) => this.orderRepositories.getOfId(id),
    gouid: ({ userId }) => this.orderRepositories.getOfUserId(userId),
    goph: ({ phone }) => this.orderRepositories.getOfCustomerPhone(phone),
  };

  constructor(private readonly orderRepositories: OrderRepositories) {}
  async execute(
    input: SearchOrderUseCaseProtocol.Input,
  ): Promise<Either<BaseApiError, SearchOrderUseCaseProtocol.Output>> {
    switch (input.search) {
      case 'goid': {
        const result = await this.searchMapper.goid(input);
        if (!result) {
          return eitherUtils.left(
            new NotFoundApiError(
              HttpResponse.error('ORDER_NOT_FOUND', 'order not found.'),
            ),
          );
        }
        return eitherUtils.right(result);
      }
      case 'gouid': {
        const result = await this.searchMapper.gouid(input);
        return eitherUtils.right(result);
      }
      case 'goph': {
        const result = await this.searchMapper.goph(input);
        return eitherUtils.right(result);
      }
    }
  }
}
