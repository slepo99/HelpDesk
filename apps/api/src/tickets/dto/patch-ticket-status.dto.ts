import { ApiProperty } from '@nestjs/swagger';
import { TicketStatus } from '../../../generated/prisma/enums.js';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';

export class PatchTicketStatusRequset {
  @ApiProperty({
    description: 'Ticket statuse',
    enum: TicketStatus,

    example: TicketStatus.NEW,
  })
  @IsEnum(TicketStatus, { each: true })
  @IsNotEmpty()
  @IsString()
  status: TicketStatus;
}
