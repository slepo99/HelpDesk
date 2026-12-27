import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TicketPriority } from '../../../generated/prisma/enums.js';
import { IsEnum, IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateTicketRequest {
  @ApiProperty({
    description: 'Ticket subject',
    example: 'Cannot complete payment',
    type: 'string',
  })
  @IsNotEmpty()
  @IsString()
  subject: string;

  @ApiProperty({
    description: 'ID of the ticket category',
    example: 'd31fdb34-761d-4fe3-8c41-5fc83d96c9fb',
    type: 'string',
    format: 'uuid',
  })
  @IsUUID()
  @IsString()
  categoryId: string;

  @ApiProperty({
    description: 'Ticket priority',
    example: TicketPriority.NORMAL,
    enum: TicketPriority,
  })
  @IsEnum(TicketPriority)
  priority: TicketPriority;

  @ApiProperty({
    description: 'Ticket description',
    example: 'I need help',
    type: 'string',
  })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiPropertyOptional({ type: 'string', format: 'binary' })
  file?: never;
}
