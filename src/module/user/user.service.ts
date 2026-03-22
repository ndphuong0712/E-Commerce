import { ROLE } from '@common/constant/role.constant'
import { DuplicateError } from '@common/error/duplicate.error'
import { Tx } from '@common/type/prisma.type'
import { UpdateMyProfile } from '@module/profile/profile.type'
import { UserRepository } from '@module/user/user.repository'
import {
  CreateUser,
  CreateUserByAdmin,
  GetUserListForAdmin,
  UpdatePasswordByEmail,
  UpdateUserByAdmin
} from '@module/user/user.type'
import {
  ForbiddenException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
  UnprocessableEntityException
} from '@nestjs/common'
import { DatabaseService } from '@shared/service/database.service'
import { PasswordService } from '@shared/service/password.service'
import { Prisma } from 'prisma/generated/prisma/client'

@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly databaseService: DatabaseService,
    private readonly passwordService: PasswordService
  ) {}

  private async findActiveOrThrow(id: number, options?: Partial<Prisma.UserFindUniqueArgs>) {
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

  getActiveOrThrow(id: number) {
    return this.findActiveOrThrow(id)
  }

  getActiveProfileOrThrow(id: number) {
    return this.findActiveOrThrow(id, { omit: { password: true, totpSecret: true } })
  }

  async getForAdmin(id: number) {
    const user = await this.userRepository.findById(id, {
      include: { role: true },
      omit: { password: true, totpSecret: true }
    })
    if (!user) throw new NotFoundException({ error: 'User not found' })
    return user
  }

  async getListForAdmin(input: GetUserListForAdmin) {
    if (input.roleId) {
      const role = await this.databaseService.findRoleById(input.roleId)
      if (!role) input.roleId = undefined
    }
    return this.userRepository.findList(input)
  }

  existsByRoleId(roleId: number) {
    return this.userRepository.existsByRoleId(roleId)
  }

  create(data: CreateUser, tx?: Tx) {
    return this.userRepository.create(data, tx)
  }

  async createByAdmin(input: CreateUserByAdmin, userId: number) {
    try {
      const user = await this.databaseService.findUserById(userId)
      if (!user) throw new UnauthorizedException('Unauthorized')
      if (user.status === 'BANNED') throw new ForbiddenException({ error: 'User has been banned' })
      const role = await this.databaseService.findRoleById(input.roleId)
      if (!role) throw new NotFoundException({ error: 'Role not found' })
      if (
        !([ROLE.ADMIN, ROLE.OPERATOR] as string[]).includes(user.role.name) ||
        user.roleId === input.roleId ||
        (user.role.name === ROLE.OPERATOR && role.name === ROLE.ADMIN)
      ) {
        throw new ForbiddenException({ error: 'Access denied' })
      }
      input.password = this.passwordService.hash(input.password)
      const createdUser = await this.userRepository.create(input)
      return { ...createdUser, role }
    } catch (err) {
      if (err instanceof DuplicateError)
        throw new UnprocessableEntityException({ error: { email: 'Email already exists' } })
      throw err
    }
  }

  updatePasswordByEmail(data: UpdatePasswordByEmail, tx?: Tx) {
    return this.userRepository.update({ where: { email: data.email }, data: { password: data.password } }, tx)
  }

  updateTotpSecret(id: number, totpSecret: string | null, tx?: Tx) {
    return this.userRepository.update({ where: { id }, data: { totpSecret } }, tx)
  }

  updateProfile(id: number, input: UpdateMyProfile) {
    return this.userRepository.update({
      where: { id, status: 'ACTIVE' },
      data: input,
      omit: { password: true, totpSecret: true }
    })
  }

  updatePassword(id: number, password: string) {
    return this.userRepository.update({ where: { id, status: 'ACTIVE' }, data: { password } })
  }

  async updateByAdmin(id: number, input: UpdateUserByAdmin, userId: number) {
    try {
      if (id === userId) throw new ForbiddenException({ error: 'Cannot update yourself' })
      const updatedUser = await this.databaseService.findUserById(id)
      if (!updatedUser) throw new NotFoundException({ error: 'User not found' })
      const user = await this.databaseService.findUserById(userId)
      if (!user) throw new UnauthorizedException('Unauthorized')
      if (user.status === 'BANNED') throw new ForbiddenException({ error: 'User has been banned' })
      const role = await this.databaseService.findRoleById(input.roleId)
      if (!role) throw new NotFoundException({ error: 'Role not found' })
      if (
        !([ROLE.ADMIN, ROLE.OPERATOR] as string[]).includes(user.role.name) ||
        user.roleId === input.roleId ||
        (user.role.name === ROLE.OPERATOR && role.name === ROLE.ADMIN) ||
        user.roleId === updatedUser.roleId ||
        (user.role.name === ROLE.OPERATOR && updatedUser.role.name === ROLE.ADMIN)
      ) {
        throw new ForbiddenException({ error: 'Access denied' })
      }
      if (input.password) input.password = this.passwordService.hash(input.password)
      const updatedUserData = await this.userRepository.update({
        where: { id },
        data: input,
        include: { role: true },
        omit: { password: true, totpSecret: true }
      })
      if (!updatedUserData) throw new NotFoundException({ error: 'User not found' })
      return updatedUserData
    } catch (err) {
      if (err instanceof DuplicateError)
        throw new UnprocessableEntityException({ error: { email: 'Email already exists' } })
      throw err
    }
  }

  async deleteByAdmin(id: number, userId: number) {
    if (id === userId) throw new ForbiddenException({ error: 'Cannot delete yourself' })
    const deletedUser = await this.databaseService.findUserById(id)
    if (!deletedUser) throw new NotFoundException({ error: 'User not found' })
    const user = await this.databaseService.findUserById(userId)
    if (!user) throw new UnauthorizedException('Unauthorized')
    if (user.status === 'BANNED') throw new ForbiddenException({ error: 'User has been banned' })
    if (
      !([ROLE.ADMIN, ROLE.OPERATOR] as string[]).includes(user.role.name) ||
      user.roleId === deletedUser.roleId ||
      (user.role.name === ROLE.OPERATOR && deletedUser.role.name === ROLE.ADMIN)
    ) {
      throw new ForbiddenException({ error: 'Access denied' })
    }
    const deletedUserData = await this.userRepository.delete(id)
    if (!deletedUserData) throw new NotFoundException({ error: 'User not found' })
    return deletedUserData
  }
}
