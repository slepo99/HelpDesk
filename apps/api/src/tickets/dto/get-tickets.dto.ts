import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  TicketPriority,
  TicketStatus,
} from '../../../generated/prisma/enums.js';
import { PaginationQuery } from '../../common/dto/pagination.dto.js';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional, IsUUID, isUUID } from 'class-validator';
import { randomUUID } from 'crypto';

export class TicketQuery extends PaginationQuery {
  limit: number = 24;
  @ApiPropertyOptional({
    description: 'Ticket statuses',
    enum: TicketStatus,
    isArray: true,
    example: [TicketStatus.NEW, TicketStatus.IN_PROGRESS],
  })
  @Transform(({ value }) =>
    Array.isArray(value) ? value : value ? [value] : undefined,
  )
  @IsOptional()
  @IsEnum(TicketStatus, { each: true })
  status?: TicketStatus[];

  @ApiPropertyOptional({
    description: 'Ticket priorities',
    enum: TicketPriority,
    isArray: true,
    example: [TicketPriority.NORMAL, TicketPriority.HIGH],
  })
  @Transform(({ value }) =>
    Array.isArray(value) ? value : value ? [value] : undefined,
  )
  @IsOptional()
  @IsEnum(TicketPriority, { each: true })
  priority?: TicketPriority[];

  @ApiPropertyOptional({
    description: 'Ticket category ids',
    type: String,
    isArray: true,
    example: ['550e8400-e29b-41d4-a716-446655440000'],
  })
  @Transform(({ value }) =>
    Array.isArray(value) ? value : value ? [value] : undefined,
  )
  @IsOptional()
  @IsUUID('all', { each: true })
  categoryId?: string[];
}
