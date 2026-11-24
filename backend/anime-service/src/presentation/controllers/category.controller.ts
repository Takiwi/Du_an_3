import { CreateCategoryUsecase } from '@application/usecase/category/createCategory.usecase';
import { DeleteCategoryUsecase } from '@application/usecase/category/deleteCategory.usecase';
import { GetCategoriesUseCase } from '@application/usecase/category/getCategories.usecase';
import { UpdateCategoryUsecase } from '@application/usecase/category/updateCategory.dto';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  ApiCommonErrors,
  ApiSuccessResponse,
  ApplyApiErrorsResponse,
} from '@packages/api-docs';
import {
  Permissions,
  PublicRoute,
  RoleAndPermissionGuard,
  Roles,
} from '@packages/authorization';
import { CreateCategoryDto } from '@presentation/dto/requests/createCategory.dto';
import { UpdateCategoryDto } from '@presentation/dto/requests/updateCategory.dto';
import { CategoryResponseDto } from '@presentation/dto/responses/categoryResponse.dto';
import { categoryMapper } from '@presentation/mapper/category.mapper';
import { ERROR_DEFINITIONS } from '../configs/error.config';

@ApiTags('Category')
@ApiBearerAuth()
@ApiCommonErrors()
@UseGuards(RoleAndPermissionGuard)
@Controller('category')
export class CategoryController {
  constructor(
    private readonly getCategoriesUseCase: GetCategoriesUseCase,
    private readonly createCategoryUsecase: CreateCategoryUsecase,
    private readonly updateCategoryUsecase: UpdateCategoryUsecase,
    private readonly deleteCategoryUsecase: DeleteCategoryUsecase,
  ) {}

  @ApiOperation({
    summary: 'Lấy danh sách tất cả thể loại',
    description: 'Lấy toàn bộ danh sách thể loại phim (không phân trang)',
  })
  @ApiSuccessResponse({
    status: 200,
    model: CategoryResponseDto,
    isArray: true,
    message: 'Get categories successfully',
  })
  @PublicRoute()
  @Get()
  async getCategories() {
    const result = await this.getCategoriesUseCase.execute();

    if (result.isErr()) throw result.error;

    return result.value.map(categoryMapper);
  }

  @ApiOperation({
    summary: 'Tạo mới thể loại',
    description:
      'Tạo một thể loại phim mới trong hệ thống (Yêu cầu quyền Admin)',
  })
  @ApiSuccessResponse({
    status: 201,
    model: CategoryResponseDto,
    message: 'Create category successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'CATEGORY_ALREADY_EXISTS',
    'INVALID_DESCRIPTION',
  ])
  @Roles('ADMIN')
  @Permissions('ANIME_DATA:WRITE')
  @Post()
  async create(@Body() createCategoryDto: CreateCategoryDto) {
    const result = await this.createCategoryUsecase.execute(createCategoryDto);

    if (result.isErr()) throw result.error;

    return categoryMapper(result.value);
  }

  @ApiOperation({
    summary: 'Cập nhật thể loại',
    description:
      'Cập nhật tiêu đề hoặc mô tả của thể loại theo ID (Yêu cầu quyền Admin)',
  })
  @ApiSuccessResponse({
    status: 200,
    message: 'Update category successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_UUID',
    'CATEGORY_NOT_FOUND',
    'INVALID_DESCRIPTION',
  ])
  @Roles('ADMIN')
  @Permissions('ANIME_DATA:WRITE')
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    const result = await this.updateCategoryUsecase.execute(
      id,
      updateCategoryDto,
    );

    if (result.isErr()) throw result.error;

    return { message: 'Update category successfully' };
  }

  @ApiOperation({
    summary: 'Xóa thể loại',
    description: 'Xóa thể loại theo ID (Yêu cầu quyền Admin)',
  })
  @ApiSuccessResponse({
    status: 200,
    message: 'Delete category successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_UUID',
    'CATEGORY_NOT_FOUND',
  ])
  @Roles('ADMIN')
  @Permissions('ANIME_DATA:WRITE')
  @Delete(':id')
  async delete(@Param('id') id: string) {
    const result = await this.deleteCategoryUsecase.execute(id);

    if (result.isErr()) throw result.error;

    return { message: 'Delete category successfully' };
  }
}
