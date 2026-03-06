import { PaginationSchema } from '@common/schema/pagination.schema'
import z from 'zod'

export type Pagination = z.infer<typeof PaginationSchema>
