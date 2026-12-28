import { Module } from '@nestjs/common';
import { TicketsService } from './tickets.service.js';
import { TicketsController } from './tickets.controller.js';
import { AuthModule } from '../auth/auth.module.js';
import { SlaService } from './sla.service.js';
import { StorageModule } from '../storage/storage.module.js';

@Module({
  controllers: [TicketsController],
  providers: [TicketsService, SlaService],
  imports: [AuthModule, StorageModule],
})
export class TicketsModule {}
