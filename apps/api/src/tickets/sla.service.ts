import { Injectable } from "@nestjs/common";
import { TicketPriority } from "../../generated/prisma/enums.js";

@Injectable()
export class SlaService {
  calculateFirstResponseDueAt(
    priority: TicketPriority,
    createdAt = new Date(),
  ): Date {
    const hours = {
      [TicketPriority.LOW]: 24,
      [TicketPriority.NORMAL]: 8,
      [TicketPriority.HIGH]: 4,
      [TicketPriority.URGENT]: 1,
    };

    return new Date(
      createdAt.getTime() + hours[priority] * 60 * 60 * 1000,
    );
  }
    resumeResolutionDueAt(
    resolutionDueAt: Date,
    slaPausedAt: Date | null,
    now = new Date(),
  ): Date {
    if (!slaPausedAt) return resolutionDueAt;

    const pausedMs = now.getTime() - slaPausedAt.getTime();
    return new Date(resolutionDueAt.getTime() + pausedMs);
  }
}