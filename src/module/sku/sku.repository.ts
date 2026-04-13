import { CreateSku, SkuInput } from '@module/sku/sku.type'
import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class SkuRepository {
  constructor(private readonly prismaService: PrismaService) {}

  createMany(data: CreateSku[]) {
    return this.prismaService.sku.createMany({ data: data })
  }

  update(id: number, data: SkuInput) {
    return this.prismaService.sku.update({ where: { id }, data })
  }

  deleteMany(ids: number[]) {
    return this.prismaService.sku.updateMany({ where: { id: { in: ids } }, data: { deletedAt: new Date() } })
  }
}
