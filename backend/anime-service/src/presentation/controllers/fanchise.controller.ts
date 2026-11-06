import { CreateFranchiseUseCase } from '@application/usecase/franchise/createFranchise.usecase';
import { DeleteFranchiseUseCase } from '@application/usecase/franchise/deleteFranchise.usecase';
import { GetFranchiseUseCase } from '@application/usecase/franchise/getFranchise.usecase';
import { UpdateFranchiseUseCase } from '@application/usecase/franchise/updateFranchise.usecase';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateFranchiseDto } from '@presentation/dto/requests/createFranchise.dto';
import { UpdateFranchiseDto } from '@presentation/dto/requests/updateFranchise.dto';

@Controller('franchise')
export class FranchiseController {
  constructor(
    private readonly getFranchiseUseCase: GetFranchiseUseCase,
    private readonly createFranchiseUseCase: CreateFranchiseUseCase,
    private readonly updateFranchiseUseCase: UpdateFranchiseUseCase,
    private readonly deleteFranchiseUseCase: DeleteFranchiseUseCase,
  ) {}

  @Get('/:id')
  async getFranchise(@Param() id: string) {
    const result = await this.getFranchiseUseCase.execute(id);

    if (result.isErr()) throw result.error;

    return result.value;
  }

  @Post('create')
  async create(@Body() createFranchiseDto: CreateFranchiseDto) {
    const result =
      await this.createFranchiseUseCase.execute(createFranchiseDto);

    if (result.isErr()) throw result.error;

    return result.value;
  }

  @Patch('update/:id')
  async update(
    @Param() id: string,
    @Body() updateFranchiseDto: UpdateFranchiseDto,
  ) {
    const result = await this.updateFranchiseUseCase.execute(
      id,
      updateFranchiseDto,
    );

    if (result.isErr()) throw result.error;

    return result.value;
  }

  @Delete('delete/:id')
  async delete(@Param() id: string) {
    const result = await this.deleteFranchiseUseCase.execute(id);

    if (result.isErr()) return result.error;

    return result.value;
  }
}
