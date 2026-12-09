import { Franchise } from '@domain/entities/franchise/franchise.entity';
import {
  FRANCHISE_REPOSITORY,
  type IFranchiseRepository,
} from '@domain/repositories/IFranchise.repository';
import { Inject, Injectable } from '@nestjs/common';
import { GetListOutput } from '@packages/api-docs';
import { GetFranchiseListInput } from './franchise.contract';

@Injectable()
export class GetFranchiseListUseCase {
  constructor(
    @Inject(FRANCHISE_REPOSITORY)
    private readonly franchiseRepository: IFranchiseRepository,
  ) {}

  async execute(
    input: GetFranchiseListInput,
  ): Promise<GetListOutput<Franchise>> {
    // 1. create default
    const defaultLimit = Math.min(100, Math.max(1, input.limit ?? 10));
    const defaultPage = Math.max(1, input.page ?? 1);
    const defaultSort = input.sort ?? 'newest';

    // 2. get franchises
    const franchises = await this.franchiseRepository.getFranchise(
      defaultPage,
      defaultLimit,
      defaultSort,
    );

    return {
      items: franchises.items,
      pagination: {
        limit: defaultLimit,
        page: defaultPage,
        total: franchises.total,
        totalPages: Math.ceil(franchises.total / defaultLimit),
      },
    };
  }
}
