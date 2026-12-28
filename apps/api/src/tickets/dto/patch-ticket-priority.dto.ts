import { ApiProperty } from '@nestjs/swagger';
import {
  TicketPriority,
  TicketStatus,
} from '../../../generated/prisma/enums.js';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';

export class PatchTicketPriorityRequset {
  @ApiProperty({
    description: 'Ticket priority',
    enum: TicketPriority,
    isArray: true,
    example: TicketPriority.NORMAL,
  })
  @IsEnum(TicketPriority, { each: true })
  @IsNotEmpty()
  priority: TicketPriority;
}
