import { Injectable } from '@nestjs/common'
import { CreateShopMember } from '@module/shop-member/shop-member.type'
import { PrismaService } from '@shared/service/prisma.service'
import { Tx } from '@common/type/prisma.type'
import { PaginationQuery } from '@common/type/pagination.type'

@Injectable()
export class ShopMemberRepository {
  constructor(private readonly prismaService: PrismaService) {}

  create(data: CreateShopMember, tx: Tx = this.prismaService.client) {
    return tx.shopMember.create({ data })
  }

  findByShopIdUserId(shopId: number, userId: number) {
    return this.prismaService.shopMember.findUnique({ where: { shopId_userId: { shopId, userId } } })
  }

  findByShopIdUserIdWithShopUserRole(shopId: number, userId: number) {
    return this.prismaService.shopMember.findUnique({
      where: { shopId_userId: { shopId, userId } },
      include: { shop: true, user: true, role: true }
    })
  }

  async getListByShopId(shopId: number, query: PaginationQuery) {
    const { limit, page } = query
    const [items, total] = await Promise.all([
      this.prismaService.shopMember.findMany({
        where: { shopId },
        include: { user: { omit: { password: true, totpSecret: true } }, role: true },
        skip: (page - 1) * limit,
        take: limit
      }),
      this.prismaService.shopMember.count({ where: { shopId } })
    ])
    return { items, total }
  }

  update(id: number, roleId: number) {
    return this.prismaService.shopMember.update({
      where: { id },
      data: { roleId },
      include: { user: { omit: { password: true, totpSecret: true } }, role: true }
    })
  }

  delete(id: number) {
    return this.prismaService.shopMember.softDelete(id)
  }

  findById(id: number) {
    return this.prismaService.shopMember.findUnique({
      where: { id },
      include: { user: { omit: { password: true, totpSecret: true } }, role: true }
    })
  }

  findAllShopsByUserId(userId: number) {
    return this.prismaService.shopMember.findMany({
      where: { userId },
      include: { shop: true, role: true }
    })
  }
}
