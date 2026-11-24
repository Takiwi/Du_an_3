import { ApiProperty } from "@nestjs/swagger";

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface GetListOutput<T> {
  items: T[];
  pagination: Pagination;
}

export class PaginationDto implements Pagination {
  @ApiProperty({ example: 100, description: "Tổng số phần tử" })
  total!: number;

  @ApiProperty({ example: 1, description: "Trang hiện tại" })
  page!: number;

  @ApiProperty({ example: 10, description: "Số phần tử mỗi trang" })
  limit!: number;

  @ApiProperty({ example: 10, description: "Tổng số trang" })
  totalPages!: number;

  constructor(pagination?: Pagination) {
    if (pagination) {
      this.total = pagination.total;
      this.page = pagination.page;
      this.limit = pagination.limit;
      this.totalPages = pagination.totalPages;
    }
  }
}

export interface CursorPagination {
  nextCursor: string | null;
  hasMore: boolean;
}

export class CursorPaginationDto implements CursorPagination {
  @ApiProperty({
    example: "123e4567-e89b-12d3-a456-426614174000",
    nullable: true,
    description: "Con trỏ cho trang tiếp theo (null nếu hết dữ liệu)",
  })
  nextCursor!: string | null;

  @ApiProperty({
    example: true,
    description: "Còn dữ liệu trang tiếp theo hay không",
  })
  hasMore!: boolean;

  constructor(pagination?: CursorPagination) {
    if (pagination) {
      this.nextCursor = pagination.nextCursor;
      this.hasMore = pagination.hasMore;
    }
  }
}
