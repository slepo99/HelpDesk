
import { PaginationQuery } from '../../../common/dto/pagination.dto.js';

export class CategoryQuery extends PaginationQuery {
  limit: number = 50;
}