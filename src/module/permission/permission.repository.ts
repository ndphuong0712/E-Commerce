import { CreatePermission, UpdatePermission } from '@module/permission/permission.type'
import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class PermissionRepository {
  constructor(private readonly prismaService: PrismaService) {}

  create(data: CreatePermission) {
    return this.prismaService.permission.create({ data: { ...data, module: 'custom' } })
  }

  findById(id: number) {
    return this.prismaService.permission.findUnique({ where: { id } })
  }

  update(id: number, data: UpdatePermission) {
    return this.prismaService.permission.update({
      where: { id },
      data
    })
  }

  findAll() {
    return this.prismaService.permission.findMany()
  }

  delete(id: number) {
    return this.prismaService.permission.softDelete(id)
  }

  findByIds(ids: number[]) {
    return this.prismaService.permission.findMany({ where: { id: { in: ids } } })
  }
}
