import z from 'zod'

export const PaginationSchema = z.object({
  page: z.coerce.number().int().min(1),
  limit: z.coerce.number().int().min(1),
  totalPages: z.int().min(1)
})

export const PaginationQuerySchema = PaginationSchema.pick({ page: true, limit: true })
