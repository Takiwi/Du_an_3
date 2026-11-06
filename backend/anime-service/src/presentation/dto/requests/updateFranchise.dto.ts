import { PartialType } from '@nestjs/swagger';
import { CreateFranchiseDto } from './createFranchise.dto';
import { FranchiseUseCaseUpdate } from '@application/usecase/franchise/franchise.contract';

export class UpdateFranchiseDto
  extends PartialType(CreateFranchiseDto)
  implements FranchiseUseCaseUpdate {}
