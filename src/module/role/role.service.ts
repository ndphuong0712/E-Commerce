import { BASE_ROLES } from '@common/constant/role.constant'
import { DuplicateError } from '@common/error/duplicate.error'
import { PaginationQuery } from '@common/type/pagination.type'
import { PermissionService } from '@module/permission/permission.service'
import { RoleRepository } from '@module/role/role.repository'
import { CreateRole, UpdateRole } from '@module/role/role.type'
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException
} from '@nestjs/common'

@Injectable()
export class RoleService {
  constructor(
    private readonly roleRepository: RoleRepository,
    private readonly permissionService: PermissionService
  ) {}

  async create(input: CreateRole) {
    try {
      return await this.roleRepository.create(input)
    } catch (err) {
      if (err instanceof DuplicateError) throw new UnprocessableEntityException({ name: 'Name already exists' })
      throw err
    }
  }

  async findById(id: number) {
    const role = await this.roleRepository.findById(id)
    if (!role) throw new NotFoundException({ error: 'Role not found' })
    return role
  }

  findList(query: PaginationQuery) {
    return this.roleRepository.findList(query)
  }

  async delete(id: number) {
    const role = await this.roleRepository.findById(id)
    if (!role) throw new NotFoundException({ error: 'Role not found' })
    if (BASE_ROLES.includes(role.name)) throw new ForbiddenException({ error: 'Cannot delete system role' })
    const deletedRole = await this.roleRepository.delete(id)
    if (!deletedRole) throw new NotFoundException({ error: 'Role not found' })
    return deletedRole
  }

  async update(id: number, input: UpdateRole) {
    try {
      const role = await this.roleRepository.findById(id)
      if (!role) throw new NotFoundException({ error: 'Role not found' })
      if (BASE_ROLES.includes(role.name)) throw new ForbiddenException({ error: 'Cannot modify system role' })
      if (input.permissionIds.length > 0) {
        const permissions = await this.permissionService.findByIds(input.permissionIds)
        if (permissions.length !== input.permissionIds.length) {
          throw new BadRequestException({ error: 'Invalid permissionIds' })
        }
      }
      const updatedRole = await this.roleRepository.update(id, input)
      if (!updatedRole) throw new NotFoundException({ error: 'Role not found' })
      return updatedRole
    } catch (err) {
      if (err instanceof DuplicateError) throw new UnprocessableEntityException({ name: 'Name already exists' })
      throw err
    }
  }
}
