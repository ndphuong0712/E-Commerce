import { CreatePermissionSchema, UpdatePermissionSchema } from '@module/permission/permission.schema'
import { createZodDto } from 'nestjs-zod'

export class CreatePermissionDto extends createZodDto(CreatePermissionSchema) {}
export class UpdatePermissionDto extends createZodDto(UpdatePermissionSchema) {}
