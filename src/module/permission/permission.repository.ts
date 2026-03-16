import { DuplicateError } from '@common/error/duplicate.error'
import { PaginationQuery } from '@common/type/pagination.type'
import { CreatePermission, UpdatePermission } from '@module/permission/permission.type'
import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class PermissionRepository {
  constructor(private readonly prismaService: PrismaService) {}

  async create(data: CreatePermission) {
    try {
      return await this.prismaService.permission.create({ data: { ...data, module: 'custom' } })
    } catch (err) {
      if (err.code === 'P2002') throw new DuplicateError()
      throw err
    }
  }

  findById(id: number) {
    return this.prismaService.permission.findUnique({ where: { id, deletedAt: null } })
  }

  async update(id: number, data: UpdatePermission) {
    try {
      return await this.prismaService.permission.update({
        where: { id, deletedAt: null },
        data
      })
    } catch (err) {
      if (err.code === 'P2025') return null
      if (err.code === 'P2002') throw new DuplicateError()
      throw err
    }
  }

  async findList(query: PaginationQuery) {
    const [items, total] = await Promise.all([
      this.prismaService.permission.findMany({
        where: { deletedAt: null },
        skip: (query.page - 1) * query.limit,
        take: query.limit
      }),
      this.prismaService.permission.count({ where: { deletedAt: null } })
    ])
    return { items, total }
  }

  async delete(id: number) {
    try {
      return await this.prismaService.permission.update({
        where: { id, deletedAt: null },
        data: { deletedAt: new Date() }
      })
    } catch (err) {
      if (err.code === 'P2025') return null
      throw err
    }
  }

  findByIds(ids: number[]) {
    return this.prismaService.permission.findMany({ where: { id: { in: ids }, deletedAt: null } })
  }
}
