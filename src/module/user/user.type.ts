import { UserSchema } from '@module/user/user.schema'
import z from 'zod'

export type User = z.infer<typeof UserSchema>
export type CreateUser = Pick<User, 'name' | 'email' | 'password'> & { roleId?: number }
export type UpdatePasswordByEmail = Pick<User, 'email' | 'password'>
export type UpdateTotpSecret = Pick<User, 'id' | 'totpSecret'>
