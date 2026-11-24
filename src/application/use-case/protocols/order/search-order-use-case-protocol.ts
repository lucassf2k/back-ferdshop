import type { BaseApiError } from '../../../../common/api-erros/base-api-error';
import type { Either } from '../../../../common/api-erros/either-error';
import type { OrderResponseWithProducts } from './order-response';

// goid - get of id
// gouid - get of user id
// goph - get of phone

export type SearchParams = 'goid' | 'gouid' | 'goph';

export namespace SearchOrderUseCaseProtocol {
  export type Input =
    | { search: 'goid'; id: string }
    | { search: 'gouid'; userId: string }
    | { search: 'goph'; phone: string };

  export type Output =
    | OrderResponseWithProducts
    | OrderResponseWithProducts[]
    | undefined;

  export interface Interface {
    execute(
      input: SearchOrderUseCaseProtocol.Input,
    ): Promise<Either<BaseApiError, SearchOrderUseCaseProtocol.Output>>;
  }
}
