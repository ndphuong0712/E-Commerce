import { ChangeMyPasswordSchema, UpdateMyProfileSchema } from '@module/profile/profile.schema'
import z from 'zod'

export type UpdateMyProfile = z.infer<typeof UpdateMyProfileSchema>
export type ChangeMyPassword = z.infer<typeof ChangeMyPasswordSchema>
