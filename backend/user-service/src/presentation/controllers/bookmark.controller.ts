import { CreateBookmarkUsecase } from '@application/useCases/bookmark/createBookmark.usecase';
import {
  Body,
  Controller,
  Delete,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { RoleAndPermissionGuard, Roles } from '@packages/authorization';
import { AppError } from '@packages/pattern';
import { ClsService } from '@packages/request-context';

@UseGuards(RoleAndPermissionGuard)
@Controller('bookmark')
export class BookmarkController {
  constructor(
    private readonly clsService: ClsService,
    private readonly createBookmarkUsecase: CreateBookmarkUsecase,
  ) {}

  @Roles('USER', 'ADMIN')
  @Post(':id')
  async create(@Param('id') animeId: string) {
    const userId = this.clsService.get('userId');

    if (!userId) {
      throw new AppError('HEADER_MISSING', 'User ID is missing from request');
    }

    const result = await this.createBookmarkUsecase.execute({
      userId,
      animeId,
    });

    if (result.isErr()) throw result.error;

    return result.value;
  }

  @Roles('USER', 'ADMIN')
  @Delete(':id')
  async delete(@Param('id') id: string) {
    const userId = this.clsService.get('userId');

    if (!userId) {
      throw new AppError('HEADER_MISSING', 'User ID is missing from request');
    }
  }
}
