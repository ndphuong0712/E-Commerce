import { ERROR } from '@common/constant/error.constant'
import { DuplicateError } from '@common/error/duplicate.error'
import { PermissionRepository } from '@module/permission/permission.repository'
import { CreatePermission, UpdatePermission } from '@module/permission/permission.type'
import { Injectable } from '@nestjs/common'

@Injectable()
export class PermissionService {
  constructor(private readonly permissionRepository: PermissionRepository) {}

  async create(input: CreatePermission) {
    try {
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

  async update(id: number, input: UpdatePermission) {
    try {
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

  async delete(id: number) {
    const permission = await this.permissionRepository.delete(id)
    if (!permission) throw ERROR.PERMISSION_NOT_FOUND()
    return permission
  }

  findByIds(ids: number[]) {
    return this.permissionRepository.findByIds(ids)
  }
}
