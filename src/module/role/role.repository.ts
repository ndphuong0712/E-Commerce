import { DuplicateError } from '@common/error/duplicate.error'
import { PaginationQuery } from '@common/type/pagination.type'
import { CreateRole, UpdateRole } from '@module/role/role.type'
import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class RoleRepository {
  constructor(private readonly prismaService: PrismaService) {}

  create(data: CreateRole) {
    return this.prismaService.role.create({ data })
  }

  findById(id: number) {
    return this.prismaService.role.findUnique({
      where: { id },
      include: { permissions: { where: { deletedAt: null } } }
    })
  }

  async findList(query: PaginationQuery) {
    const [total, items] = await Promise.all([
      this.prismaService.role.count(),
      this.prismaService.role.findMany({
        skip: (query.page - 1) * query.limit,
        take: query.limit
      })
    ])
    return { items, total }
  }

  delete(id: number) {
    return this.prismaService.role.softDelete(id)
  }

  update(id: number, data: UpdateRole) {
    return this.prismaService.role.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        permissions: { set: data.permissionIds.map((item) => ({ id: item })) }
      },
      include: { permissions: { where: { deletedAt: null } } }
    })
  }

  async existsById(id: number) {
    const role = await this.prismaService.role.findFirst({ where: { id } })
    return !!role
  }
}
