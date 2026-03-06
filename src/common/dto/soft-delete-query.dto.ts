import { SoftDeleteQuerySchema } from '@common/schema/soft-delete-query.schema'
import { createZodDto } from 'nestjs-zod'

export class SoftDeleteQueryDto extends createZodDto(SoftDeleteQuerySchema) {}
