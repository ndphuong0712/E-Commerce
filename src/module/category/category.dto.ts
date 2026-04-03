import { createZodDto } from 'nestjs-zod'
import {
  CreateCategorySchema,
  UpdateCategorySchema,
  GetAllCategoriesQuerySchema
} from '@module/category/category.schema'

export class CreateCategoryDto extends createZodDto(CreateCategorySchema) {}
export class UpdateCategoryDto extends createZodDto(UpdateCategorySchema) {}
export class GetAllCategoriesQueryDto extends createZodDto(GetAllCategoriesQuerySchema) {}
