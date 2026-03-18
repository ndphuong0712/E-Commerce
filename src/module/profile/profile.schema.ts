import { matchFields } from '@common/utils/zod-helper'
import { UserSchema } from '@module/user/user.schema'
import z from 'zod'

export const UpdateMyProfileSchema = UserSchema.pick({ name: true, phoneNumber: true })
export const ChangeMyPasswordSchema = UserSchema.pick({ password: true })
  .extend({
    newPassword: UserSchema.shape.password,
    confirmNewPassword: UserSchema.shape.password
  })
  .superRefine(matchFields('newPassword', 'confirmNewPassword', 'Passwords do not match'))
