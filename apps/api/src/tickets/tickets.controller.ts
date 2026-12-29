import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { UserRole } from '../../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { ImageUpload } from '../common/decorators/image-upload.decorator.js';
import { imageFilePipe } from '../common/pipes/image-file.pipe.js';
import { CreateTicketRequest } from './dto/create-ticket.dto.js';
import { TicketsService } from './tickets.service.js';
import { TicketQuery } from './dto/get-tickets.dto.js';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { FreeTicketQuery } from './dto/get-tickets-free.dto.js';
import { PatchTicketStatusRequset } from './dto/patch-ticket-status.dto.js';
import { PatchTicketPriorityRequset } from './dto/patch-ticket-priority.dto.js';
import { PatchAssigneeRequest } from './dto/patch-ticket-assignee.dto.js';
import { PatchRateRequest } from './dto/patch-tciket-rate.dto.js';
import { CreateMessageRequest } from './dto/create-message.dto.js';

@Controller('tickets')
@ApiTags('Tickets')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post()
  @ApiOperation({
    summary: 'Create new ticket (Client only)',
  })
  @Roles(UserRole.CLIENT)
  @ImageUpload()
  create(
    @Req() req: Request,
    @Body() dto: CreateTicketRequest,
    @UploadedFile(imageFilePipe) file?: Express.Multer.File,
  ) {
    return this.ticketsService.create(req.user.id, dto, file);
  }

  @Get('/all')
  @ApiOperation({
    summary: 'Get all tickets (Admins only)',
  })
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  getAll(@Query() query: TicketQuery) {
    return this.ticketsService.getAll(query);
  }

  @Get('/my/client')
  @ApiOperation({
    summary: 'Get client tickets (Client only)',
  })
  @Roles(UserRole.CLIENT)
  getClientTickets(@Query() query: TicketQuery, @Req() req: Request) {
    return this.ticketsService.getClientTickets(query, req.user.id);
  }

  @Get('/my/assignee')
  @ApiOperation({
    summary: 'Get assignee tickets (Admins and agents only)',
  })
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  getAssigneeTickets(@Query() query: TicketQuery, @Req() req: Request) {
    return this.ticketsService.getAssigneeTickets(query, req.user.id);
  }

  @Get('/free')
  @ApiOperation({
    summary: 'Get free tickets (Admins and agents only)',
  })
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  getFree(@Query() query: FreeTicketQuery) {
    return this.ticketsService.getFreeTickets(query);
  }

  @Post(':id/take')
  @ApiOperation({
    summary: 'Take ticket to work (Admins and Agents only)',
  })
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  take(@Param('id') id: string, @Req() req: Request) {
    return this.ticketsService.take(id, req.user.id);
  }

  @Patch(':id/status')
  @ApiOperation({
    summary: 'Change ticket status (Admins and Agents only)',
  })
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  patchStatus(
    @Param('id') id: string,
    @Body() dto: PatchTicketStatusRequset,
    @Req() req: Request,
  ) {
    const { status } = dto;
    return this.ticketsService.patchStatus(
      id,
      status,
      req.user.id,
      req.user.role,
    );
  }

  @Patch(':id/priority')
  @ApiOperation({
    summary: 'Change ticket priority (Admins and Agents only)',
  })
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  patchPriority(
    @Param('id') id: string,
    @Body() dto: PatchTicketPriorityRequset,
    @Req() req: Request,
  ) {
    const { priority } = dto;
    return this.ticketsService.patchPriority(
      id,
      priority,
      req.user.id,
      req.user.role,
    );
  }

  @Patch(':id/assignee')
  @ApiOperation({
    summary: 'Change ticket assignee (Admins only)',
  })
  @Roles(UserRole.ADMIN)
  patchAssignee(
    @Param('id') id: string,
    @Body() dto: PatchAssigneeRequest,
    @Req() req: Request,
  ) {
    const { assigneeId } = dto;
    return this.ticketsService.patchAssignee(id, assigneeId, req.user.id);
  }

  @Post(':id/rate')
  @ApiOperation({
    summary: 'Rate and close ticket (Clients only)',
  })
  @Roles(UserRole.CLIENT)
  rate(
    @Param('id') id: string,
    @Body() dto: PatchRateRequest,
    @Req() req: Request,
  ) {
    const { rate } = dto;
    return this.ticketsService.rate(id, rate, req.user.id);
  }

  @Post(':id/messages')
  @Roles(UserRole.CLIENT, UserRole.AGENT, UserRole.ADMIN)
  @ImageUpload()
  @ApiOperation({
    summary:
      'Send ticket message (Admin: any ticket, client/agent: self ticket)',
  })
  addMessage(
    @Param('id') id: string,
    @Req() req: Request,
    @Body() dto: CreateMessageRequest,
    @UploadedFile(imageFilePipe) file?: Express.Multer.File,
  ) {
    return this.ticketsService.addMessage(id, req.user.id, req.user.role,dto,  file)
  }

  @Get(':id')
  @Roles(UserRole.CLIENT, UserRole.AGENT, UserRole.ADMIN)
  @ApiOperation({
    summary: 'Get ticket bt id (Assigned client / assigned agent / any admin)',
  })
  getTicket(@Param('id') id: string, @Req() req: Request) {
    return this.ticketsService.getTicket(id, req.user.id, req.user.role);
  }
}
