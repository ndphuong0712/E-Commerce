import { PaginationQuerySchema } from '@common/schema/pagination.schema'
import z from 'zod'

export const BrandSchema = z.object({
  id: z.number().int(),
  name: z.string().min(1),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullish()
})

export const CreateBrandSchema = BrandSchema.pick({ name: true })

export const UpdateBrandSchema = BrandSchema.pick({ name: true })

export const GetBrandListSchema = PaginationQuerySchema.extend({
  search: z.string().min(1).optional().catch(undefined)
})
