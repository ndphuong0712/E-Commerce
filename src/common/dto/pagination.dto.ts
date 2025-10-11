import { createZodDto } from 'nestjs-zod'
import z from 'zod'

const PaginationSchema = z.object({
  page: z.coerce.number().int().min(1),
  limit: z.coerce.number().int().min(1),
  totalPages: z.int().min(1)
})

const PaginationQuerySchema = PaginationSchema.pick({ page: true, limit: true })

export type PaginationType = z.infer<typeof PaginationSchema>

export class PaginationQueryDto extends createZodDto(PaginationQuerySchema) {}
