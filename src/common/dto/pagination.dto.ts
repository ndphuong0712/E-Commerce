import { PaginationQuerySchema } from '@common/schema/pagination.schema'
import { createZodDto } from 'nestjs-zod'

export class PaginationQueryDto extends createZodDto(PaginationQuerySchema) {}
