import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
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
import { UsersService } from '../users/users.service.js';
import { CreateMessageRequest } from './dto/create-message.dto.js';

@Injectable()
export class TicketsService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly storageService: StorageService,
    private readonly slaService: SlaService,
    private readonly usersService: UsersService,
  ) {}

  private async getById(ticketId: string) {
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

  async getAll(dto: TicketQuery) {
    const {
      page,
      limit,
      status: statuses,
      priority: priorities,
      categoryId: categories,
    } = dto;
    const where = {
      status: {
        in: statuses,
      },
      priority: {
        in: priorities,
      },
      categoryId: {
        in: categories,
      },
    };
    const [items, total] = await this.prismaService.$transaction([
      this.prismaService.ticket.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'asc' },
        where,
      }),
      this.prismaService.ticket.count({ where }),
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
    const where = {
      status: TicketStatus.NEW,
      priority: {
        in: priorities,
      },
      categoryId: {
        in: categories,
      },
      assigneeId: null,
    };
    const [items, total] = await this.prismaService.$transaction([
      this.prismaService.ticket.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'asc' },
        where,
      }),
      this.prismaService.ticket.count({ where }),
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
    const where = {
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
    };
    const [items, total] = await this.prismaService.$transaction([
      this.prismaService.ticket.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'asc' },
        where,
      }),
      this.prismaService.ticket.count({ where }),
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
    const where = {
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
    };
    const [items, total] = await this.prismaService.$transaction([
      this.prismaService.ticket.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'asc' },
        where,
      }),
      this.prismaService.ticket.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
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

  async addMessage(
    ticketId: string,
    userId: string,
    userRole: UserRole,
    dto: CreateMessageRequest,
    file?: Express.Multer.File,
  ) {
    const ticket = await this.getById(ticketId); // 404

    const isAdmin = userRole === UserRole.ADMIN;
    const isClientTicket =
      userRole === UserRole.CLIENT && ticket.clientId === userId;
    const isAgentTicket =
      userRole === UserRole.AGENT && ticket.assigneeId === userId;

    if (!isAdmin && !isClientTicket && !isAgentTicket) {
      throw new ForbiddenException('You cannot write to this ticket');
    }
    if (userRole === UserRole.CLIENT && dto.isInternal) {
      throw new ForbiddenException('Clients cannot create internal notes');
    }
    if (ticket.status === TicketStatus.CLOSED) {
      throw new ConflictException('Ticket is closed');
    }
    if (!dto.body?.trim() && !file) {
      throw new BadRequestException('Message is empty');
    }

    const fileData = file ? await this.storageService.upload(file) : null;
    const { body, isInternal } = dto;
    try {
      return await this.prismaService.$transaction(async (tx) => {
        const message = await tx.message.create({
          data: {
            body,
            isInternal,
            ticketId: ticket.id,
            authorId: userId,
            ...(fileData && { attachments: { create: fileData } }),
          },
          include: { attachments: true },
        });

        if (!isClientTicket && !isInternal) {
          await tx.ticket.updateMany({
            where: { id: ticket.id, firstRespondedAt: null },
            data: { firstRespondedAt: message.createdAt },
          });
        }

        if (
          isClientTicket &&
          (ticket.status === TicketStatus.WAITING_CLIENT ||
            ticket.status === TicketStatus.RESOLVED)
        ) {
          const pausedAt =
            ticket.status === TicketStatus.RESOLVED
              ? ticket.resolvedAt
              : ticket.slaPausedAt;

          const { count } = await tx.ticket.updateMany({
            where: { id: ticket.id, status: ticket.status },
            data: {
              status: TicketStatus.IN_PROGRESS,
              slaPausedAt: null,
              resolvedAt: null,
              resolutionDueAt: this.slaService.resumeResolutionDueAt(
                ticket.resolutionDueAt,
                pausedAt,
                message.createdAt,
              ),
            },
          });
          if (count === 0) {
            throw new ConflictException('Ticket was changed, try again');
          }

          await tx.ticketEvent.create({
            data: {
              ticketId: ticket.id,
              actorId: userId,
              type: TicketEventType.STATUS_CHANGED,
              oldValue: ticket.status,
              newValue: TicketStatus.IN_PROGRESS,
            },
          });
        }

        return message;
      });
    } catch (error) {
      if (fileData) await this.storageService.remove(fileData.fileKey);
      throw error;
    }
  }

  async take(ticketId: string, agentId: string) {
    const ticket = await this.getById(ticketId);

    return this.prismaService.$transaction(async (tx) => {
      const { count } = await tx.ticket.updateMany({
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

      if (count === 0) {
        throw new ConflictException('Ticket is already taken');
      }

      await tx.ticketEvent.create({
        data: {
          ticketId,
          actorId: agentId,
          type: TicketEventType.ASSIGNED,
          newValue: agentId,
        },
      });

      await tx.ticketEvent.create({
        data: {
          ticketId,
          actorId: agentId,
          type: TicketEventType.STATUS_CHANGED,
          oldValue: ticket.status,
          newValue: TicketStatus.IN_PROGRESS,
        },
      });

      return tx.ticket.findUnique({ where: { id: ticketId } });
    });
  }

  async patchStatus(
    ticketId: string,
    status: TicketStatus,
    userId: string,
    userRole: UserRole,
  ) {
    const ticket = await this.getById(ticketId);

    if (userRole !== UserRole.ADMIN && ticket.assigneeId !== userId) {
      throw new ForbiddenException('This ticket is not assigned to you');
    }

    const allowed: Partial<Record<TicketStatus, TicketStatus[]>> = {
      IN_PROGRESS: [TicketStatus.WAITING_CLIENT, TicketStatus.RESOLVED],
      WAITING_CLIENT: [TicketStatus.IN_PROGRESS],
    };
    if (!allowed[ticket.status]?.includes(status)) {
      throw new ConflictException(
        `Cannot change status from ${ticket.status} to ${status}`,
      );
    }

    const now = new Date();

    return this.prismaService.$transaction(async (tx) => {
      const { count } = await tx.ticket.updateMany({
        where: { id: ticketId, status: ticket.status },
        data: {
          status,
          slaPausedAt: status === TicketStatus.WAITING_CLIENT ? now : null,
          resolutionDueAt: this.slaService.resumeResolutionDueAt(
            ticket.resolutionDueAt,
            ticket.slaPausedAt,
            now,
          ),
          ...(status === TicketStatus.RESOLVED && { resolvedAt: now }),
        },
      });
      if (count === 0)
        throw new ConflictException('Ticket was changed, try again');

      await tx.ticketEvent.create({
        data: {
          ticketId,
          actorId: userId,
          type: TicketEventType.STATUS_CHANGED,
          oldValue: ticket.status,
          newValue: status,
        },
      });

      return tx.ticket.findUnique({ where: { id: ticketId } });
    });
  }

  async patchPriority(
    ticketId: string,
    priority: TicketPriority,
    userId: string,
    userRole: UserRole,
  ) {
    const ticket = await this.getById(ticketId);

    if (userRole !== UserRole.ADMIN && ticket.assigneeId !== userId) {
      throw new ForbiddenException('This ticket is not assigned to you');
    }
    const now = new Date();
    return this.prismaService.$transaction(async (tx) => {
      const { count } = await tx.ticket.updateMany({
        where: {
          id: ticket.id,
          priority: ticket.priority,
        },
        data: {
          priority,
          ...(ticket.firstRespondedAt === null && {
            firstResponseDueAt: this.slaService.calculateFirstResponseDueAt(
              priority,
              ticket.createdAt,
            ),
          }),
        },
      });
      if (count === 0)
        throw new ConflictException('Ticket was changed, try again');

      await tx.ticketEvent.create({
        data: {
          ticketId,
          actorId: userId,
          type: TicketEventType.PRIORITY_CHANGED,
          oldValue: ticket.priority,
          newValue: priority,
        },
      });

      return tx.ticket.findUnique({ where: { id: ticketId } });
    });
  }

  async patchAssignee(ticketId: string, assigneeId: string, userId: string) {
    const assignee = await this.usersService.getUser(assigneeId);
    const ticket = await this.getById(ticketId);

    if (assignee.role === UserRole.CLIENT) {
      throw new ForbiddenException('This ticket cannot be assigned to client');
    }
    return this.prismaService.$transaction(async (tx) => {
      const isNew = ticket.status === TicketStatus.NEW;
      const { count } = await tx.ticket.updateMany({
        where: {
          id: ticket.id,
          assigneeId: ticket.assigneeId,
        },
        data: {
          assigneeId,
          ...(isNew && { status: TicketStatus.IN_PROGRESS }),
        },
      });
      if (count === 0)
        throw new ConflictException('Ticket was changed, try again');

      await tx.ticketEvent.create({
        data: {
          ticketId,
          actorId: userId,
          type: TicketEventType.ASSIGNED,
          oldValue: String(ticket.assigneeId),
          newValue: assigneeId,
        },
      });

      if (isNew) {
        await tx.ticketEvent.create({
          data: {
            ticketId,
            actorId: userId,
            type: TicketEventType.STATUS_CHANGED,
            oldValue: ticket.status,
            newValue: TicketStatus.IN_PROGRESS,
          },
        });
      }

      return tx.ticket.findUnique({ where: { id: ticketId } });
    });
  }

  async rate(ticketId: string, rate: number, userId: string) {
    const ticket = await this.getById(ticketId);

    if (ticket.clientId !== userId) {
      throw new ForbiddenException('This ticket cannot be rated');
    }

    if (ticket.status !== TicketStatus.RESOLVED) {
      throw new ConflictException('This ticket cannot be rated');
    }

    const now = new Date();
    return this.prismaService.$transaction(async (tx) => {
      const { count } = await tx.ticket.updateMany({
        where: {
          id: ticketId,
          clientId: userId,
          status: TicketStatus.RESOLVED,
        },
        data: {
          rating: rate,
          status: TicketStatus.CLOSED,
          closedAt: now,
        },
      });
      if (count === 0)
        throw new ConflictException('Ticket was changed, try again');

      await tx.ticketEvent.create({
        data: {
          ticketId,
          actorId: userId,
          type: TicketEventType.STATUS_CHANGED,
          oldValue: ticket.status,
          newValue: TicketStatus.CLOSED,
        },
      });
      return tx.ticket.findUnique({ where: { id: ticketId } });
    });
  }

  async getTicket(ticketId: string, userId: string, userRole: UserRole) {
    const ticket = await this.getById(ticketId);

    const isAdmin = userRole === UserRole.ADMIN;

    const isClient = userRole === UserRole.CLIENT && ticket.clientId === userId;

    const isAgent =
      userRole === UserRole.AGENT &&
      (ticket.assigneeId === userId ||
        (ticket.status === TicketStatus.NEW && ticket.assigneeId === null));

    if (!isAdmin && !isClient && !isAgent) {
      throw new ForbiddenException('Forbidden');
    }

    const details = await this.prismaService.ticket.findUnique({
      where: { id: ticketId },
      include: {
        messages: {
          where: isClient ? { isInternal: false } : {},
          orderBy: { createdAt: 'asc' },
          include: { attachments: true },
        },
        ticketEvents: { orderBy: { createdAt: 'asc' } },
        notifications: { where: { userId } },
      },
    });

    const messages = await Promise.all(
      details!.messages.map(async (message) => ({
        ...message,
        attachments: await Promise.all(
          message.attachments.map(async ({ fileKey, ...attachment }) => ({
            ...attachment,
            url: await this.storageService.getUrl(fileKey),
          })),
        ),
      })),
    );

    return { ...details, messages };
  }
}
