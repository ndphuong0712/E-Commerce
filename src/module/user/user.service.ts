import { ERROR } from '@common/constant/error.constant'
import { ROLE } from '@common/constant/role.constant'
import { DuplicateError } from '@common/error/duplicate.error'
import { ForeignKeyConstraintError } from '@common/error/foreign-key-constraint.error'
import { Tx } from '@common/type/prisma.type'
import { UpdateMyProfile } from '@module/profile/profile.type'
import { Role } from '@module/role/role.type'
import { UserRepository } from '@module/user/user.repository'
import {
  CreateUser,
  CreateUserByAdmin,
  GetUserListForAdmin,
  UpdatePasswordByEmail,
  UpdateUserByAdmin,
  User
} from '@module/user/user.type'
import {
  BadRequestException,
  ForbiddenException,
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

  private async validateActorOrThrow(actorId: number) {
    const actor = await this.databaseService.findUserById(actorId)
    if (!actor) throw ERROR.UNAUTHORIZED()
    if (actor.status === 'BANNED') throw ERROR.USER_BANNED()
    return actor
  }

  private async validateUserOrThrow(userId: number) {
    const user = await this.databaseService.findUserById(userId)
    if (!user) throw ERROR.USER_NOT_FOUND()
    return user
  }

  private async validateRoleForCreateOrThow(roleId: number, actor: User & { role: Role }) {
    const role = await this.databaseService.findRoleById(roleId)
    if (!role) throw ERROR.ROLE_NOT_FOUND()
    if (
      !([ROLE.ADMIN, ROLE.OPERATOR] as string[]).includes(actor.role.name) ||
      actor.roleId === roleId ||
      (actor.role.name === ROLE.OPERATOR && role.name === ROLE.ADMIN)
    ) {
      throw ERROR.ACCESS_DENIED()
    }
    return role
  }

  private async validateRoleForUpdateOrThrow(
    roleId: number,
    user: User & { role: Role },
    actor: User & { role: Role }
  ) {
    const role = await this.databaseService.findRoleById(roleId)
    if (!role) throw ERROR.ROLE_NOT_FOUND()
    if (
      !([ROLE.ADMIN, ROLE.OPERATOR] as string[]).includes(actor.role.name) ||
      actor.roleId === roleId ||
      (actor.role.name === ROLE.OPERATOR && role.name === ROLE.ADMIN) ||
      actor.roleId === user.roleId ||
      (actor.role.name === ROLE.OPERATOR && user.role.name === ROLE.ADMIN)
    ) {
      throw ERROR.ACCESS_DENIED()
    }
    return role
  }

  private validateRoleForDeleteOrthrow(user: User & { role: Role }, actor: User & { role: Role }) {
    if (
      !([ROLE.ADMIN, ROLE.OPERATOR] as string[]).includes(actor.role.name) ||
      actor.roleId === user.roleId ||
      (actor.role.name === ROLE.OPERATOR && user.role.name === ROLE.ADMIN)
    ) {
      throw ERROR.ACCESS_DENIED()
    }
  }

  findByEmail(email: string, tx?: Tx) {
    return this.userRepository.findByEmail(email, tx)
  }

  async getActiveOrThrow(id: number) {
    const user = await this.userRepository.findById(id)
    if (!user) {
      throw ERROR.USER_NOT_FOUND()
    }
    if (user.status === 'BANNED') {
      throw ERROR.USER_BANNED()
    }
    return user
  }

  async getActiveProfileOrThrow(id: number) {
    const user = await this.userRepository.findProfileById(id)
    if (!user) {
      throw ERROR.USER_NOT_FOUND()
    }
    if (user.status === 'BANNED') {
      throw ERROR.USER_BANNED()
    }
    return user
  }

  async getForAdmin(id: number) {
    const user = await this.userRepository.findProfileByIdWithRole(id)
    if (!user) throw ERROR.USER_NOT_FOUND()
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

  async createByAdmin(input: CreateUserByAdmin, actorId: number) {
    try {
      const actor = await this.validateActorOrThrow(actorId)
      const role = await this.validateRoleForCreateOrThow(input.roleId, actor)
      input.password = this.passwordService.hash(input.password)
      const createdUser = await this.userRepository.create(input)
      return { ...createdUser, role }
    } catch (err) {
      if (err instanceof DuplicateError) {
        throw ERROR.EMAIL_ALREADY_EXISTS()
      }
      if (err instanceof ForeignKeyConstraintError) {
        throw ERROR.INVALID_ROLE_ID()
      }
      throw err
    }
  }

  updatePasswordByEmail(data: UpdatePasswordByEmail, tx?: Tx) {
    return this.userRepository.updatePasswordByEmail(data, tx)
  }

  updateTotpSecret(id: number, totpSecret: string | null, tx?: Tx) {
    return this.userRepository.updateTotpSecret(id, totpSecret, tx)
  }

  updateProfile(id: number, input: UpdateMyProfile) {
    return this.userRepository.updateProfile(id, input)
  }

  updatePassword(id: number, password: string) {
    return this.userRepository.updatePassword(id, password)
  }

  async updateByAdmin(id: number, input: UpdateUserByAdmin, actorId: number) {
    try {
      if (id === actorId) throw ERROR.CANNOT_UPDATE_YOURSELF()
      const [user, actor] = await Promise.all([this.validateUserOrThrow(id), this.validateActorOrThrow(actorId)])
      await this.validateRoleForUpdateOrThrow(input.roleId, user, actor)
      if (input.password) input.password = this.passwordService.hash(input.password)
      const updatedUserData = await this.userRepository.update(id, input)
      if (!updatedUserData) throw ERROR.USER_NOT_FOUND()
      return updatedUserData
    } catch (err) {
      if (err instanceof DuplicateError) {
        throw ERROR.EMAIL_ALREADY_EXISTS()
      }
      if (err instanceof ForeignKeyConstraintError) {
        throw ERROR.INVALID_ROLE_ID()
      }
      throw err
    }
  }

  async deleteByAdmin(id: number, actorId: number) {
    if (id === actorId) throw ERROR.CANNOT_DELETE_YOURSELF()
    const [user, actor] = await Promise.all([this.validateUserOrThrow(id), this.validateActorOrThrow(actorId)])
    this.validateRoleForDeleteOrthrow(user, actor)
    const deletedUserData = await this.userRepository.delete(id)
    if (!deletedUserData) throw ERROR.USER_NOT_FOUND()
    return deletedUserData
  }
}
