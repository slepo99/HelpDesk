import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import type { Response } from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';
import { isDev } from '../utils/is-dev.util.js';
import { LoginRequest } from './dto/login.dto.js';
import { RegisterRequest } from './dto/register.dto.js';

const REUSE_GRACE_MS = 30_000;

function toMs(value: string) {
  const match = /^(\d+)([smhd])$/.exec(value);
  if (!match) throw new Error(`Invalid TTL: ${value}`);
  const units = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
  return Number(match[1]) * units[match[2] as keyof typeof units];
}

@Injectable()
export class AuthService {
  private readonly accessTtlMs: number;
  private readonly refreshTtlMs: number;

  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
  ) {
    this.accessTtlMs = toMs(
      configService.getOrThrow<string>('JWT_ACCESS_TOKEN_TTL'),
    );
    this.refreshTtlMs = toMs(
      configService.getOrThrow<string>('JWT_REFRESH_TOKEN_TTL'),
    );
  }

  async register({ name, email, password }: RegisterRequest) {
    const exists = await this.prismaService.user.findUnique({
      where: { email },
    });
    if (exists)
      throw new ConflictException('User with this email already exists');

    return this.prismaService.user.create({
      data: { name, email, passwordHash: await argon2.hash(password) },
      select: { id: true, name: true, email: true },
    });
  }

  async login(res: Response, { email, password }: LoginRequest) {
    const user = await this.prismaService.user.findUnique({ where: { email } });

    if (
      !user?.passwordHash ||
      !user.isActive ||
      !(await argon2.verify(user.passwordHash, password))
    ) {
      throw new UnauthorizedException('Invalid email or password');
    }

    await this.startSession(res, user.id);
  }

  async refresh(res: Response, token?: string) {
    if (!token) throw new UnauthorizedException();

    const tokenHash = this.hashToken(token);
    const now = new Date();

    const { count } = await this.prismaService.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null, expiresAt: { gt: now } },
      data: { revokedAt: now },
    });

    const session = await this.prismaService.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: { select: { isActive: true } } },
    });
    if (!session || session.expiresAt <= now || !session.user.isActive) {
      throw new UnauthorizedException();
    }

    if (count === 1) return this.startSession(res, session.userId);

    const isRecent =
      session.revokedAt &&
      now.getTime() - session.revokedAt.getTime() < REUSE_GRACE_MS;
    if (!isRecent) {
      await this.revokeAllSessions(session.userId);
      throw new UnauthorizedException();
    }

    this.setAccessCookie(res, session.userId);
  }

  async logout(res: Response, token?: string) {
    if (token) {
      await this.prismaService.refreshToken.deleteMany({
        where: { tokenHash: this.hashToken(token) },
      });
    }
    res.clearCookie('accessToken', this.cookieOptions());
    res.clearCookie('refreshToken', this.cookieOptions());
  }

  me(userId: string) {
    return this.prismaService.user.findUniqueOrThrow({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true },
    });
  }

  private async startSession(res: Response, userId: string) {
    const token = randomBytes(32).toString('base64url');

    await this.prismaService.refreshToken.deleteMany({
      where: { userId, expiresAt: { lt: new Date() } },
    });
    await this.prismaService.refreshToken.create({
      data: {
        userId,
        tokenHash: this.hashToken(token),
        expiresAt: new Date(Date.now() + this.refreshTtlMs),
      },
    });

    this.setAccessCookie(res, userId);
    res.cookie('refreshToken', token, {
      ...this.cookieOptions(),
      maxAge: this.refreshTtlMs,
    });
  }

  private setAccessCookie(res: Response, id: string) {
    const token = this.jwtService.sign(
      { id },
      { expiresIn: this.accessTtlMs / 1000 },
    );
    res.cookie('accessToken', token, {
      ...this.cookieOptions(),
      maxAge: this.accessTtlMs,
    });
  }

  private hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  private cookieOptions() {
    return {
      httpOnly: true,
      secure: !isDev(this.configService),
      sameSite: 'lax' as const,
      path: '/',
    };
  }

  private async revokeAllSessions(userId: string) {
    await this.prismaService.refreshToken.deleteMany({
      where: { userId },
    });
  }
}
