import { Injectable } from '@nestjs/common'
import { DatabaseService } from '@shared/service/database.service'
import { Prisma } from '@prisma/client'
import { CreateShopMember } from '@module/shop-member/shop-member.type'
import { PrismaService } from '@shared/service/prisma.service'
import { Tx } from '@common/type/prisma.type'

@Injectable()
export class ShopMemberRepository {
  constructor(private readonly prismaService: PrismaService) {}

  create(data: CreateShopMember, tx: Tx = this.prismaService.client) {
    return tx.shopMember.create({ data })
  }

  findByShopIdUserId(shopId: number, userId: number) {
    return this.prismaService.shopMember.findUnique({ where: { shopId_userId: { shopId, userId } } })
  }
}
