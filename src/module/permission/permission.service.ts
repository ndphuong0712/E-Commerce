import { ERROR } from '@common/constant/error.constant'
import { ROLE } from '@common/constant/role.constant'
import { DuplicateError } from '@common/error/duplicate.error'
import { PaginationQuery } from '@common/type/pagination.type'
import { PermissionRepository } from '@module/permission/permission.repository'
import { CreatePermission, UpdatePermission } from '@module/permission/permission.type'
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
  UnprocessableEntityException
} from '@nestjs/common'
import { DatabaseService } from '@shared/service/database.service'

@Injectable()
export class PermissionService {
  constructor(
    private readonly permissionRepository: PermissionRepository,
    private readonly databaseService: DatabaseService
  ) {}

  private async validateActorOrThrow(actorId: number) {
    const actor = await this.databaseService.findUserById(actorId)
    if (!actor) throw ERROR.UNAUTHORIZED()
    if (actor.status === 'BANNED') throw ERROR.USER_BANNED()
    if (actor.role.name !== ROLE.ADMIN) throw ERROR.ACCESS_DENIED()
  }

  async create(input: CreatePermission, actorId: number) {
    try {
      await this.validateActorOrThrow(actorId)
      return await this.permissionRepository.create(input)
    } catch (err) {
      if (err instanceof DuplicateError) {
        throw ERROR.PATH_METHOD_ALREADY_EXISTS()
      }
      throw err
    }
  }

  async getById(id: number) {
    const permission = await this.permissionRepository.findById(id)
    if (!permission) throw ERROR.PERMISSION_NOT_FOUND()
    return permission
  }

  async update(id: number, input: UpdatePermission, actorId: number) {
    try {
      await this.validateActorOrThrow(actorId)
      const permission = await this.permissionRepository.update(id, input)
      if (!permission) throw ERROR.PERMISSION_NOT_FOUND()
      return permission
    } catch (err) {
      if (err instanceof DuplicateError) {
        throw ERROR.PATH_METHOD_ALREADY_EXISTS()
      }
      throw err
    }
  }

  findAll() {
    return this.permissionRepository.findAll()
  }

  async delete(id: number, actorId: number) {
    await this.validateActorOrThrow(actorId)
    const permission = await this.permissionRepository.delete(id)
    if (!permission) throw ERROR.PERMISSION_NOT_FOUND()
    return permission
  }

  findByIds(ids: number[]) {
    return this.permissionRepository.findByIds(ids)
  }
}
