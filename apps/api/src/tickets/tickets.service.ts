import { Injectable } from '@nestjs/common';
import { SlaService } from './sla.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateTicketRequest } from './dto/create-ticket.dto.js';

@Injectable()
export class TicketsService {
  constructor(
    private readonly slaService: SlaService,
    private readonly prismaService: PrismaService,
  ) {}

  
  async create(clientId: string, dto: CreateTicketRequest, file?: Express.Multer.File) {
    
  }
}
