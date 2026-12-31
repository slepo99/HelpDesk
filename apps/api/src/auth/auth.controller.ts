import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service.js';
import { RegisterRequest } from './dto/register.dto.js';
import { LoginRequest } from './dto/login.dto.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import {
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { RolesGuard } from './guards/roles.guard.js';
import { Roles } from './decorators/roles.decorator.js';
import { UserRole } from '../../generated/prisma/enums.js';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({
    summary: 'Register user',
    description: 'Method for user registration',
  })
  @ApiOkResponse({
    description: 'User registered succesfuly',
  })
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  register(@Body() dto: RegisterRequest) {
    return this.authService.register(dto);
  }

  @ApiOperation({
    summary: 'Login user',
    description: 'Method for user login',
  })
  @ApiOkResponse({
    description: 'User logged in succesfuly',
  })
  @ApiUnauthorizedResponse({
    description: 'Failed to login',
  })
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginRequest, @Res({ passthrough: true }) res: Response) {
    return this.authService.login(res, dto);
  }

  @ApiOperation({
    summary: 'Refresh auth tokens',
  })
  @ApiOkResponse({
    description: 'Tokens refreshed succesfuly',
  })
  @ApiUnauthorizedResponse({
    description: 'Failed to refresh tokens',
  })
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return this.authService.refresh(res, req.cookies.refreshToken);
  }

  @ApiOperation({
    summary: 'Logout user',
  })
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return this.authService.logout(res, req.cookies.refreshToken);
  }

  @ApiOperation({
    summary: 'Check current user',
  })
  @ApiUnauthorizedResponse({
    description: 'Not authorized',
  })
  @Get('me')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.ADMIN, UserRole.AGENT, UserRole.CLIENT)
  me(@Req() req: Request & { user: { id: string } }) {
    return this.authService.me(req.user.id);
  }
}
