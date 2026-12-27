
import { Body, Controller, Post, Req, UploadedFile, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { UserRole } from '../../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { ImageUpload } from '../common/decorators/image-upload.decorator.js';
import { imageFilePipe } from '../common/pipes/image-file.pipe.js';
import { CreateTicketRequest } from './dto/create-ticket.dto.js';
import { TicketsService } from './tickets.service.js';

@Controller('tickets')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post()
  @Roles(UserRole.CLIENT)
  @ImageUpload()
  create(
    @Req() req: Request & { user: { id: string } },
    @Body() dto: CreateTicketRequest,
    @UploadedFile(imageFilePipe) file?: Express.Multer.File,
  ) {
    return this.ticketsService.create(req.user.id, dto, file);
  }
}