import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsUUID } from 'class-validator';

export class PatchAssigneeRequest {
  @ApiProperty({
    description: 'Ticket assignee id',
    example: '3552935a-094e-4b7c-b064-f7de153677f6',
  })
  @IsUUID()
  @IsNotEmpty()
  assigneeId: string;
}
