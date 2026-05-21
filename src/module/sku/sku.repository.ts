import { Tx } from '@common/type/prisma.type'
import { CreateSku, SkuInput } from '@module/sku/sku.type'
import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class SkuRepository {
  constructor(private readonly prismaService: PrismaService) {}

  createMany(data: CreateSku[], tx: Tx = this.prismaService.client) {
    return tx.sKU.createMany({ data: data })
  }

  update(id: number, data: SkuInput, tx: Tx = this.prismaService.client) {
    return tx.sKU.update({ where: { id }, data })
  }

  decrementStock(id: number, quantity: number, tx: Tx = this.prismaService.client) {
    return tx.sKU.update({
      where: { id },
      data: { stock: { decrement: quantity } }
    })
  }

  incrementStock(id: number, quantity: number, tx: Tx = this.prismaService.client) {
    return tx.sKU.update({
      where: { id },
      data: { stock: { increment: quantity } }
    })
  }

  deleteMany(ids: number[], tx: Tx = this.prismaService.client) {
    return tx.sKU.updateMany({ where: { id: { in: ids } }, data: { deletedAt: new Date() } })
  }

  findByIdWithProductShop(id: number) {
    return this.prismaService.sku.findUnique({
      where: { id, deletedAt: null, product: { deletedAt: null, shop: { deletedAt: null } } },
      include: { product: { include: { shop: true } } }
    })
  }
}
