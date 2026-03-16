import { CreateRoleSchema, UpdateRoleSchema } from '@module/role/role.schema'
import z from 'zod'

export type CreateRole = z.infer<typeof CreateRoleSchema>
export type UpdateRole = z.infer<typeof UpdateRoleSchema>
