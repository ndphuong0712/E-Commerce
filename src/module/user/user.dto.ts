import { CreateUserByAdminSchema, GetUserListForAdminSchema, UpdateUserByAdminSchema } from '@module/user/user.schema'
import { createZodDto } from 'nestjs-zod'

export class GetUserListForAdminDto extends createZodDto(GetUserListForAdminSchema) {}
export class CreateUserByAdminDto extends createZodDto(CreateUserByAdminSchema) {}
export class UpdateUserByAdminDto extends createZodDto(UpdateUserByAdminSchema) {}
