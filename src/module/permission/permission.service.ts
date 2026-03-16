import { DuplicateError } from '@common/error/duplicate.error'
import { PaginationQuery } from '@common/type/pagination.type'
import { PermissionRepository } from '@module/permission/permission.repository'
import { CreatePermission, UpdatePermission } from '@module/permission/permission.type'
import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common'

@Injectable()
export class PermissionService {
  constructor(private readonly permissionRepository: PermissionRepository) {}

  async create(input: CreatePermission) {
    try {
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

  async findById(id: number) {
    const permission = await this.permissionRepository.findById(id)
    if (!permission) throw new NotFoundException({ error: 'Permission not found' })
    return permission
  }

  async update(id: number, input: UpdatePermission) {
    try {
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

  findList(query: PaginationQuery) {
    return this.permissionRepository.findList(query)
  }

  async delete(id: number) {
    const permission = await this.permissionRepository.delete(id)
    if (!permission) throw new NotFoundException({ error: 'Permission not found' })
    return permission
  }

  findByIds(ids: number[]) {
    return this.permissionRepository.findByIds(ids)
  }
}
