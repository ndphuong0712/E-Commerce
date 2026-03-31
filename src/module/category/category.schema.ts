import { z } from 'zod'

export const CategorySchema = z.object({
  id: z.number().int(),
  name: z.string().min(1),
  image: z.string().min(1),
  parentCategoryId: z.int().positive().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullish()
})

export const CreateCategorySchema = CategorySchema.pick({
  name: true,
  image: true
}).extend({ parentCategoryId: CategorySchema.shape.parentCategoryId.optional() })

export const UpdateCategorySchema = CategorySchema.pick({
  name: true,
  image: true
}).extend({ parentCategoryId: CategorySchema.shape.parentCategoryId.optional() })

export const GetAllCategoriesQuerySchema = z.object({
  parentCategoryId: z.coerce.number().int().positive().nullable().catch(null)
})
