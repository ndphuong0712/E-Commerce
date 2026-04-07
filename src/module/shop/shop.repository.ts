import { Injectable } from '@nestjs/common'
import { CreateShop, UpdateShop, UpdateShopForAdmin } from '@module/shop/shop.type'
import { PrismaService } from '@shared/service/prisma.service'
import { Tx } from '@common/type/prisma.type'
import { ERROR } from '@common/constant/error.constant'
import { PaginationQuery } from '@common/type/pagination.type'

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

  update(id: number, data: UpdateShop | UpdateShopForAdmin) {
    return this.prismaService.shop.update({
      where: { id },
      data: data
    })
  }

  softDelete(id: number) {
    return this.prismaService.shop.softDelete(id)
  }

  async findList(query: PaginationQuery) {
    const { limit, page } = query
    const [items, total] = await Promise.all([
      this.prismaService.shop.findMany({ skip: (page - 1) * limit, take: limit }),
      this.prismaService.shop.count()
    ])
    return { items, total }
  }
}
