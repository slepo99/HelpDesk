import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SlaService } from './sla.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateTicketRequest } from './dto/create-ticket.dto.js';
import { StorageService } from '../storage/storage.service.js';
import { UploadedFileInfo } from '../storage/types/storage.type.js';
import {
  TicketEventType,
  TicketPriority,
  TicketStatus,
  UserRole,
} from '../../generated/prisma/enums.js';
import { TicketQuery } from './dto/get-tickets.dto.js';
import { FreeTicketQuery } from './dto/get-tickets-free.dto.js';

@Injectable()
export class TicketsService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly storageService: StorageService,
    private readonly slaService: SlaService,
  ) {}

  async getAll(dto: TicketQuery) {
    const {
      page,
      limit,
      status: statuses,
      priority: priorities,
      categoryId: categories,
    } = dto;

    const [items, total] = await this.prismaService.$transaction([
      this.prismaService.ticket.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'asc' },
        where: {
          status: {
            in: statuses,
          },
          priority: {
            in: priorities,
          },
          categoryId: {
            in: categories,
          },
        },
      }),
      this.prismaService.ticket.count(),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getFreeTickets(dto: FreeTicketQuery) {
    const { page, limit, priority: priorities, categoryId: categories } = dto;

    const [items, total] = await this.prismaService.$transaction([
      this.prismaService.ticket.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'asc' },
        where: {
          status: TicketStatus.NEW,
          priority: {
            in: priorities,
          },
          categoryId: {
            in: categories,
          },
          assigneeId: null,
        },
      }),
      this.prismaService.ticket.count(),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getAssigneeTickets(dto: TicketQuery, assigneeId: string) {
    const {
      page,
      limit,
      status: statuses,
      priority: priorities,
      categoryId: categories,
    } = dto;

    const [items, total] = await this.prismaService.$transaction([
      this.prismaService.ticket.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'asc' },
        where: {
          status: {
            in: statuses,
          },
          priority: {
            in: priorities,
          },
          categoryId: {
            in: categories,
          },
          assigneeId: assigneeId,
        },
      }),
      this.prismaService.ticket.count(),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getClientTickets(dto: TicketQuery, clientId: string) {
    const {
      page,
      limit,
      status: statuses,
      priority: priorities,
      categoryId: categories,
    } = dto;

    const [items, total] = await this.prismaService.$transaction([
      this.prismaService.ticket.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'asc' },
        where: {
          status: {
            in: statuses,
          },
          priority: {
            in: priorities,
          },
          categoryId: {
            in: categories,
          },
          clientId: clientId,
        },
      }),
      this.prismaService.ticket.count(),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getById(ticketId: string) {
    const ticket = await this.prismaService.ticket.findFirst({
      where: {
        id: ticketId,
      },
    });
    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }
    return ticket;
  }

  async create(
    clientId: string,
    dto: CreateTicketRequest,
    file?: Express.Multer.File,
  ) {
    const { subject, categoryId, description } = dto;
    const priority = TicketPriority.NORMAL;
    const category = await this.prismaService.category.findFirst({
      where: {
        id: categoryId,
        isActive: true,
      },
    });
    if (!category) {
      throw new NotFoundException('Wrong category');
    }
    const fileData = file ? await this.storageService.upload(file) : null;

    const createdAt = new Date();
    try {
      return await this.prismaService.ticket.create({
        data: {
          clientId,
          subject,
          categoryId,
          priority,
          createdAt,
          firstResponseDueAt: this.slaService.calculateFirstResponseDueAt(
            priority,
            createdAt,
          ),
          resolutionDueAt: new Date(createdAt.getTime() + 48 * 60 * 60 * 1000),
          messages: {
            create: {
              authorId: clientId,
              body: description,
              ...(fileData && { attachments: { create: fileData } }),
            },
          },
          ticketEvents: {
            create: {
              actorId: clientId,
              type: TicketEventType.CREATED,
            },
          },
        },
      });
    } catch (error) {
      if (fileData) await this.storageService.remove(fileData.fileKey);
      throw error;
    }
  }

  async take(ticketId: string, agentId: string) {
    const ticket = await this.getById(ticketId);

    const result = await this.prismaService.ticket.updateMany({
      where: {
        id: ticket.id,
        status: TicketStatus.NEW,
        assigneeId: null,
      },
      data: {
        assigneeId: agentId,
        status: TicketStatus.IN_PROGRESS,
      },
    });

    if (result.count === 0) {
      throw new ConflictException('Ticket is already taken');
    }
  }

  async patchStatus(ticketId: string, status: TicketStatus) {
    const ticket = await this.getById(ticketId);
    await this.prismaService.ticket.update({
      where: {
        id: ticket.id,
      },
      data: {
        status,
      },
    });
  }
}
