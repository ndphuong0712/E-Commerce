import { Tx } from '@common/type/prisma.type'
import { UpdateMyProfile } from '@module/profile/profile.type'
import { UserRepository } from '@module/user/user.repository'
import { CreateUser, UpdatePasswordByEmail } from '@module/user/user.type'
import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common'
import { Prisma } from 'prisma/generated/prisma/client'

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  private async getUserOrThrow(id: number, options?: Partial<Prisma.UserFindUniqueArgs>) {
    const user = await this.userRepository.findById(id, options)
    if (!user) {
      throw new NotFoundException({ error: 'User not found' })
    }
    if (user.status === 'BANNED') {
      throw new ForbiddenException({ error: 'User has been banned' })
    }
    return user
  }

  findByEmail(email: string, tx?: Tx) {
    return this.userRepository.findByEmail(email, tx)
  }

  getActiveUserOrThrow(id: number) {
    return this.getUserOrThrow(id)
  }

  getActiveProfileOrThrow(id: number) {
    return this.getUserOrThrow(id, { omit: { password: true, totpSecret: true } })
  }

  create(data: CreateUser, tx?: Tx) {
    return this.userRepository.create(data, tx)
  }

  updatePasswordByEmail(data: UpdatePasswordByEmail, tx?: Tx) {
    return this.userRepository.update({ where: { email: data.email }, data: { password: data.password } }, tx)
  }

  updateTotpSecret(id: number, totpSecret: string | null, tx?: Tx) {
    return this.userRepository.update({ where: { id }, data: { totpSecret } }, tx)
  }

  updateProfile(id: number, input: UpdateMyProfile) {
    return this.userRepository.update({ where: { id }, data: input, omit: { password: true, totpSecret: true } })
  }

  updatePassword(id: number, password: string) {
    return this.userRepository.update({ where: { id }, data: { password } })
  }
}
