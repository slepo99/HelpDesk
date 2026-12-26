import { Module } from '@nestjs/common';
import { CategoriesService } from './categories.service.js';
import { CategoriesController } from './categories.controller.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  controllers: [CategoriesController],
  providers: [CategoriesService],
  imports: [AuthModule],
})
export class CategoriesModule {}
