import { Module } from '@nestjs/common'
import { CategoryController } from '@module/category/category.controller'
import { CategoryService } from '@module/category/category.service'
import { CategoryRepository } from '@module/category/category.repository'

@Module({
  controllers: [CategoryController],
  providers: [CategoryService, CategoryRepository],
  exports: [CategoryService]
})
export class CategoryModule {}
