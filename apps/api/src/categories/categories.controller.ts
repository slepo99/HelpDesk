import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CategoriesService } from './categories.service.js';
import {
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CreateCategoryRequest } from './dto/create-category.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../../generated/prisma/enums.js';
import { CategoryQuery } from './dto/category-query.dto.js';

@ApiTags('Categories')
@Controller('categories')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Post('create')
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Create category (admin only)',
    description: 'Required role: ADMIN',
  })
  @ApiCookieAuth()
  @ApiCreatedResponse({ description: 'Category created successfully' })
  @ApiUnauthorizedResponse({ description: 'Not authenticated' })
  @ApiForbiddenResponse({ description: 'Admin role required' })
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateCategoryRequest) {
    return this.categoriesService.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all categories',
  })
  @ApiUnauthorizedResponse({ description: 'Not authenticated' })
  @HttpCode(HttpStatus.OK)
  getAll(@Query() query: CategoryQuery) {
    return this.categoriesService.getAll(query);
  }
}
