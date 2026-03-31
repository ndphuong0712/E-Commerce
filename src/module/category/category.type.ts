import z from 'zod'
import {
  CreateCategorySchema,
  GetAllCategoriesQuerySchema,
  UpdateCategorySchema
} from '@module/category/category.schema'

export type CreateCategory = z.infer<typeof CreateCategorySchema>
export type UpdateCategory = z.infer<typeof UpdateCategorySchema>
export type GetAllCategoriesQuery = z.infer<typeof GetAllCategoriesQuerySchema>
