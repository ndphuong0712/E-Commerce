import { Tx } from '@common/type/prisma.type'
import { UpdateMyProfile } from '@module/profile/profile.type'
import { UserRepository } from '@module/user/user.repository'
import { CreateUser, UpdatePasswordByEmail, UpdateTotpSecret } from '@module/user/user.type'
import { ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common'

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  findUserByEmail(email: string, tx?: Tx) {
    return this.userRepository.findByEmail(email, tx)
  }

  async getActiveUserOrThrow(id: number) {
    const user = await this.userRepository.findById(id)
    if (!user) {
      throw new NotFoundException({ error: 'User not found' })
    }
    if (user.status === 'BANNED') {
      throw new ForbiddenException({ error: 'User has been banned' })
    }
    return user
  }

  async getActiveProfileOrThrow(id: number) {
    const user = await this.userRepository.findProfileById(id)
    if (!user) {
      throw new NotFoundException({ error: 'User not found' })
    }
    if (user.status === 'BANNED') {
      throw new ForbiddenException({ error: 'User has been banned' })
    }
    return user
  }

  createUser(data: CreateUser, tx?: Tx) {
    return this.userRepository.create(data, tx)
  }

  updatePasswordByEmail(data: UpdatePasswordByEmail, tx?: Tx) {
    return this.userRepository.updatePasswordByEmail(data, tx)
  }

  updateTotpSecret(data: UpdateTotpSecret, tx?: Tx) {
    return this.userRepository.updateTotpSecret(data, tx)
  }

  updateProfile(id: number, input: UpdateMyProfile) {
    return this.userRepository.updateProfile(id, input)
  }

  updatePassword(id: number, password: string) {
    return this.userRepository.updatePassword(id, password)
  }
}
