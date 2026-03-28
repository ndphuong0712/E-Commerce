import { CreateRoleSchema, RoleSchema, UpdateRoleSchema } from '@module/role/role.schema'
import z from 'zod'

export type Role = z.infer<typeof RoleSchema>
export type CreateRole = z.infer<typeof CreateRoleSchema>
export type UpdateRole = z.infer<typeof UpdateRoleSchema>
