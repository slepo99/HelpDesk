import { OmitType } from '@nestjs/swagger';
import { TicketQuery } from './get-tickets.dto.js';

export class FreeTicketQuery extends OmitType(
  TicketQuery,
  ['status'] as const,
) {}