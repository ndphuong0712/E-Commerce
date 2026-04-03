import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class DatabaseService {
  constructor(private readonly prismaService: PrismaService) {}

  findUserById(id: number) {
    return this.prismaService.user.findUnique({ where: { id }, include: { role: true } })
  }

  findRoleById(id: number) {
    return this.prismaService.role.findUnique({ where: { id } })
  }

  findShopById(id: number) {
    return this.prismaService.shop.findUnique({ where: { id } })
  }

  findShopRoleById(id: number) {
    return this.prismaService.shopRole.findUnique({ where: { id } })
  }
}
