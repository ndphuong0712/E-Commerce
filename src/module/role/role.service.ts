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

@Injectable()
export class RoleService {
  constructor(
    private readonly roleRepository: RoleRepository,
    private readonly permissionService: PermissionService,
    private readonly databaseService: DatabaseService,
    private readonly userService: UserService
  ) {}

  async create(input: CreateRole, userId: number) {
    try {
      const user = await this.databaseService.findUserById(userId)
      if (!user) throw new UnauthorizedException('Unauthorized')
      if (user.status === 'BANNED') throw new ForbiddenException({ error: 'User has been banned' })
      if (user.role.name !== ROLE.ADMIN) throw new ForbiddenException({ error: 'Access denied' })
      return await this.roleRepository.create(input)
    } catch (err) {
      if (err instanceof DuplicateError) throw new UnprocessableEntityException({ name: 'Name already exists' })
      throw err
    }
  }

  async getById(id: number) {
    const role = await this.roleRepository.findById(id)
    if (!role) throw new NotFoundException({ error: 'Role not found' })
    return role
  }

  findList(query: PaginationQuery) {
    return this.roleRepository.findList(query)
  }

  async delete(id: number, userId: number) {
    const user = await this.databaseService.findUserById(userId)
    if (!user) throw new UnauthorizedException('Unauthorized')
    if (user.status === 'BANNED') throw new ForbiddenException({ error: 'User has been banned' })
    if (user.role.name !== ROLE.ADMIN) throw new ForbiddenException({ error: 'Access denied' })
    const role = await this.roleRepository.findById(id)
    if (!role) throw new NotFoundException({ error: 'Role not found' })
    if (BASE_ROLES.includes(role.name)) throw new ForbiddenException({ error: 'Cannot delete system role' })
    const isRoleInUse = await this.userService.existsByRoleId(id)
    if (isRoleInUse) throw new ConflictException({ error: 'Role is currently assigned to users' })
    const deletedRole = await this.roleRepository.delete(id)
    if (!deletedRole) throw new NotFoundException({ error: 'Role not found' })
    return deletedRole
  }

  async update(id: number, input: UpdateRole, userId: number) {
    try {
      const user = await this.databaseService.findUserById(userId)
      if (!user) throw new UnauthorizedException('Unauthorized')
      if (user.status === 'BANNED') throw new ForbiddenException({ error: 'User has been banned' })
      if (user.role.name !== ROLE.ADMIN) throw new ForbiddenException({ error: 'Access denied' })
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
