import { CreateRole, UpdateRole } from '@module/role/role.type'
import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class RoleRepository {
  constructor(private readonly prismaService: PrismaService) {}

  create(data: CreateRole) {
    return this.prismaService.role.create({ data })
  }

  findByIdWithPermissions(id: number) {
    return this.prismaService.role.findUnique({
      where: { id },
      include: { permissions: { where: { deletedAt: null } } }
    })
  }

  findById(id: number) {
    return this.prismaService.role.findUnique({ where: { id } })
  }

  findAll() {
    return this.prismaService.role.findMany()
  }

  delete(id: number) {
    return this.prismaService.role.softDelete(id)
  }

  update(id: number, data: UpdateRole) {
    const { name, description, permissionIds } = data
    return this.prismaService.role.update({
      where: { id },
      data: {
        name,
        description,
        permissions: { set: permissionIds.map((item) => ({ id: item })) }
      },
      include: { permissions: { where: { deletedAt: null } } }
    })
  }
}
