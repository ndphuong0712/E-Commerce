import { createZodDto } from 'nestjs-zod'
import z from 'zod'

const SoftDeleteQuerySchema = z.object({
  status: z.enum(['all', 'active', 'deleted']).default('active')
})

export type SoftDeleteQueryType = z.infer<typeof SoftDeleteQuerySchema>
export type SoftDeleteQueryStatusType = z.infer<typeof SoftDeleteQuerySchema>['status']

export class SoftDeleteQueryDto extends createZodDto(SoftDeleteQuerySchema) {}
