import { DuplicateError } from '@common/error/duplicate.error'
import { PaginationQuery } from '@common/type/pagination.type'
import { CreateRole, UpdateRole } from '@module/role/role.type'
import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class RoleRepository {
  constructor(private readonly prismaService: PrismaService) {}

  async create(data: CreateRole) {
    try {
      return await this.prismaService.role.create({ data })
    } catch (err) {
      if (err.code === 'P2002') throw new DuplicateError()
      throw err
    }
  }

  findById(id: number) {
    return this.prismaService.role.findUnique({
      where: { id, deletedAt: null },
      include: { permissions: { where: { deletedAt: null } } }
    })
  }

  async findList(query: PaginationQuery) {
    const [total, items] = await Promise.all([
      this.prismaService.role.count({ where: { deletedAt: null } }),
      this.prismaService.role.findMany({
        where: { deletedAt: null },
        skip: (query.page - 1) * query.limit,
        take: query.limit
      })
    ])
    return { items, total }
  }

  async delete(id: number) {
    try {
      return await this.prismaService.role.update({ where: { id, deletedAt: null }, data: { deletedAt: new Date() } })
    } catch (err) {
      if (err.code === 'P2025') return null
      throw err
    }
  }

  async update(id: number, data: UpdateRole) {
    try {
      return await this.prismaService.role.update({
        where: { id, deletedAt: null },
        data: {
          name: data.name,
          description: data.description,
          permissions: { set: data.permissionIds.map((item) => ({ id: item })) }
        },
        include: { permissions: { where: { deletedAt: null } } }
      })
    } catch (err) {
      if (err.code === 'P2025') return null
      if (err.code === 'P2002') throw new DuplicateError()
      throw err
    }
  }
}
