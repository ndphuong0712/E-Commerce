import { UserService } from '@module/user/user.service'
import { BASE_ROLES, ROLE } from '@common/constant/role.constant'
import { DuplicateError } from '@common/error/duplicate.error'
import { PaginationQuery } from '@common/type/pagination.type'
import { PermissionService } from '@module/permission/permission.service'
import { RoleRepository } from '@module/role/role.repository'
import { CreateRole, UpdateRole } from '@module/role/role.type'
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
  UnprocessableEntityException
} from '@nestjs/common'
import { DatabaseService } from '@shared/service/database.service'
import { ERROR } from '@common/constant/error.constant'

@Injectable()
export class RoleService {
  constructor(
    private readonly roleRepository: RoleRepository,
    private readonly permissionService: PermissionService,
    private readonly databaseService: DatabaseService,
    private readonly userService: UserService
  ) {}

  private async validateActorOrThrow(actorId: number) {
    const actor = await this.databaseService.findUserById(actorId)
    if (!actor) throw ERROR.UNAUTHORIZED()
    if (actor.status === 'BANNED') throw ERROR.USER_BANNED()
    if (actor.role.name !== ROLE.ADMIN) throw ERROR.ACCESS_DENIED()
  }

  async create(input: CreateRole, actorId: number) {
    try {
      await this.validateActorOrThrow(actorId)
      return await this.roleRepository.create(input)
    } catch (err) {
      if (err instanceof DuplicateError) throw ERROR.NAME_ALREADY_EXISTS()
      throw err
    }
  }

  async getById(id: number) {
    const role = await this.roleRepository.findById(id)
    if (!role) throw ERROR.ROLE_NOT_FOUND()
    return role
  }

  findList(query: PaginationQuery) {
    return this.roleRepository.findList(query)
  }

  async delete(id: number, actorId: number) {
    await this.validateActorOrThrow(actorId)
    const role = await this.roleRepository.findById(id)
    if (!role) throw ERROR.ROLE_NOT_FOUND()
    if (BASE_ROLES.includes(role.name)) throw ERROR.CANNOT_DELETE_SYSTEM_ROLE()
    const isRoleInUse = await this.userService.existsByRoleId(id)
    if (isRoleInUse) throw ERROR.ROLE_ASSIGNED_TO_USERS()
    const deletedRole = await this.roleRepository.delete(id)
    if (!deletedRole) throw ERROR.ROLE_NOT_FOUND()
    return deletedRole
  }

  async update(id: number, input: UpdateRole, actorId: number) {
    try {
      await this.validateActorOrThrow(actorId)
      const role = await this.roleRepository.findById(id)
      if (!role) throw ERROR.ROLE_NOT_FOUND()
      if (BASE_ROLES.includes(role.name)) throw ERROR.CANNOT_MODIFY_SYSTEM_ROLE()
      if (input.permissionIds.length > 0) {
        const permissions = await this.permissionService.findByIds(input.permissionIds)
        if (permissions.length !== input.permissionIds.length) {
          throw ERROR.INVALID_PERMISSION_IDS()
        }
      }
      const updatedRole = await this.roleRepository.update(id, input)
      if (!updatedRole) throw ERROR.ROLE_NOT_FOUND()
      return updatedRole
    } catch (err) {
      if (err instanceof DuplicateError) throw ERROR.NAME_ALREADY_EXISTS()
      throw err
    }
  }
}
