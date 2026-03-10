import z from 'zod'

export const PermissionSchema = z.object({
  id: z.int(),
  name: z.string().min(1),
  path: z.string().min(1),
  method: z.enum(['GET', 'PUT', 'POST', 'DELETE']),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullish()
})

export const CreatePermissionSchema = PermissionSchema.pick({ name: true, path: true, method: true })
export const UpdatePermissionSchema = CreatePermissionSchema
