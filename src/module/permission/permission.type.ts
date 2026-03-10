import { CreatePermissionSchema, PermissionSchema, UpdatePermissionSchema } from '@module/permission/permission.schema'
import z from 'zod'

export type Permission = z.infer<typeof PermissionSchema>
export type CreatePermission = z.infer<typeof CreatePermissionSchema>
export type UpdatePermission = z.infer<typeof UpdatePermissionSchema>
