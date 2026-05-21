import { Tx } from '@common/type/prisma.type'
import { SkuRepository } from '@module/sku/sku.repository'
import { CreateSku, SkuInput } from '@module/sku/sku.type'
import { Injectable } from '@nestjs/common'

@Injectable()
export class SkuService {
  constructor(private readonly skuRepository: SkuRepository) {}

  createMany(input: CreateSku[], tx?: Tx) {
    return this.skuRepository.createMany(input, tx)
  }

  update(id: number, input: SkuInput, tx?: Tx) {
    return this.skuRepository.update(id, input, tx)
  }

  decrementStock(id: number, quantity: number, tx?: Tx) {
    return this.skuRepository.decrementStock(id, quantity, tx)
  }

  incrementStock(id: number, quantity: number, tx?: Tx) {
    return this.skuRepository.incrementStock(id, quantity, tx)
  }

  deleteMany(ids: number[], tx?: Tx) {
    return this.skuRepository.deleteMany(ids, tx)
  }

  findByIdWithProductShop(id: number) {
    return this.skuRepository.findByIdWithProductShop(id)
  }
}
