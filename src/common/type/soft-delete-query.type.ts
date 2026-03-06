import { SoftDeleteQuerySchema } from '@common/schema/soft-delete-query.schema'
import z from 'zod'

export type SoftDeleteQuery = z.infer<typeof SoftDeleteQuerySchema>
export type SoftDeleteQueryStatus = z.infer<typeof SoftDeleteQuerySchema>['status']
