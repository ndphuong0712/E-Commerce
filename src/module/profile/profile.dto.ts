import { ChangeMyPasswordSchema, UpdateMyProfileSchema } from '@module/profile/profile.schema'
import { createZodDto } from 'nestjs-zod'

export class UpdateMyProfileDto extends createZodDto(UpdateMyProfileSchema) {}
export class ChangeMyPasswordDto extends createZodDto(ChangeMyPasswordSchema) {}
