import z from 'zod'

export const PaginationSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1),
  limit: z.coerce.number().int().min(1).catch(10),
  total: z.int()
})

export const PaginationQuerySchema = PaginationSchema.pick({ page: true, limit: true })
