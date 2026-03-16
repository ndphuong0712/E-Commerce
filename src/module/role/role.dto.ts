import { CreateRoleSchema, UpdateRoleSchema } from '@module/role/role.schema'
import { createZodDto } from 'nestjs-zod'

export class CreateRoleDto extends createZodDto(CreateRoleSchema) {}
export class UpdateRoleDto extends createZodDto(UpdateRoleSchema) {}
