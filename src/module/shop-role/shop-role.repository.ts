import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class ShopRoleRepository {
  constructor(private readonly prismaService: PrismaService) {}

  findByIdWithPermissions(id: number) {
    return this.prismaService.shopRole.findUnique({
      where: { id },
      include: { permissions: { where: { deletedAt: null } } }
    })
  }

  findAll() {
    return this.prismaService.shopRole.findMany()
  }

  findRoleByName(name: string) {
    return this.prismaService.shopRole.findUnique({ where: { name } })
  }
}
