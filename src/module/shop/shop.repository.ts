import { Injectable } from '@nestjs/common'
import { DatabaseService } from '@shared/service/database.service'
import { Prisma } from '@prisma/client'
import { CreateShop, UpdateShop } from '@module/shop/shop.type'
import { PrismaService } from '@shared/service/prisma.service'
import { Tx } from '@common/type/prisma.type'
import { ERROR } from '@common/constant/error.constant'

@Injectable()
export class ShopRepository {
  constructor(private readonly prismaService: PrismaService) {}

  create(userId: number, data: CreateShop, tx: Tx = this.prismaService.client) {
    return tx.shop.create({
      data: {
        ...data,
        ownerId: userId
      }
    })
  }

  findById(id: number) {
    return this.prismaService.shop.findUnique({ where: { id } })
  }

  async update(id: number, data: UpdateShop) {
    const shop = await this.prismaService.shop.update({
      where: { id },
      data: data
    })
    if (!shop) throw ERROR.SHOP_NOT_FOUND()
    return shop
  }

  async softDelete(id: number) {
    const shop = await this.prismaService.shop.softDelete(id)
    if (!shop) throw ERROR.SHOP_NOT_FOUND()
    return shop
  }
}
