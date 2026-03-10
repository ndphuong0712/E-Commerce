import { PaginationQuerySchema, PaginationSchema } from '@common/schema/pagination.schema'
import z from 'zod'

export type Pagination = z.infer<typeof PaginationSchema>
export type PagiinationQuery = z.infer<typeof PaginationQuerySchema>
