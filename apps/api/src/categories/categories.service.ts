import { Injectable } from '@nestjs/common';
import { CreateCategoryRequest } from './dto/create-category.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CategoryQuery } from './dto/category-query.dto.js';

@Injectable()
export class CategoriesService {
  constructor(private readonly prismaService: PrismaService) {}

  async create(dto: CreateCategoryRequest) {
    const category = await this.prismaService.category.create({
      data: {
        name: dto.name,
      },
    });
    return category
  }

    async getAll({ page, limit }: CategoryQuery) {
    const [items, total] = await this.prismaService.$transaction([
      this.prismaService.category.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { name: 'asc' },
      }),
      this.prismaService.category.count(),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

}
