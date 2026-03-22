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

  async create(input: CreatePermission, userId: number) {
    try {
      const user = await this.databaseService.findUserById(userId)
      if (!user) throw new UnauthorizedException('Unauthorized')
      if (user.status === 'BANNED') throw new ForbiddenException({ error: 'User has been banned' })
      if (user.role.name !== ROLE.ADMIN) throw new ForbiddenException({ error: 'Access denied' })
      return await this.permissionRepository.create(input)
    } catch (err) {
      if (err instanceof DuplicateError) {
        throw new UnprocessableEntityException({
          path: 'Path-Method already exists',
          method: 'Path-Method already exists'
        })
      }
      throw err
    }
  }

  async getById(id: number) {
    const permission = await this.permissionRepository.findById(id)
    if (!permission) throw new NotFoundException({ error: 'Permission not found' })
    return permission
  }

  async update(id: number, input: UpdatePermission, userId: number) {
    try {
      const user = await this.databaseService.findUserById(userId)
      if (!user) throw new UnauthorizedException('Unauthorized')
      if (user.status === 'BANNED') throw new ForbiddenException({ error: 'User has been banned' })
      if (user.role.name !== ROLE.ADMIN) throw new ForbiddenException({ error: 'Access denied' })
      const permission = await this.permissionRepository.update(id, input)
      if (!permission) throw new NotFoundException({ error: 'Permission not found' })
      return permission
    } catch (err) {
      if (err instanceof DuplicateError) {
        throw new UnprocessableEntityException({
          path: 'Path-Method already exists',
          method: 'Path-Method already exists'
        })
      }
      throw err
    }
  }

  findAll() {
    return this.permissionRepository.findAll()
  }

  async delete(id: number, userId: number) {
    const user = await this.databaseService.findUserById(userId)
    if (!user) throw new UnauthorizedException('Unauthorized')
    if (user.status === 'BANNED') throw new ForbiddenException({ error: 'User has been banned' })
    if (user.role.name !== ROLE.ADMIN) throw new ForbiddenException({ error: 'Access denied' })
    if (!user) throw new UnauthorizedException('Unauthorized')
    const permission = await this.permissionRepository.delete(id)
    if (!permission) throw new NotFoundException({ error: 'Permission not found' })
    return permission
  }

  findByIds(ids: number[]) {
    return this.permissionRepository.findByIds(ids)
  }
}
