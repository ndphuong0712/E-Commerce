import { SkuRepository } from '@module/sku/sku.repository'
import { CreateSku, SkuInput } from '@module/sku/sku.type'
import { Injectable } from '@nestjs/common'

@Injectable()
export class SkuService {
  constructor(private readonly skuRepository: SkuRepository) {}

  createMany(input: CreateSku[]) {
    return this.skuRepository.createMany(input)
  }

  update(id: number, input: SkuInput) {
    return this.skuRepository.update(id, input)
  }

  deleteMany(ids: number[]) {
    return this.skuRepository.deleteMany(ids)
  }

  findByIdWithProductShop(id: number) {
    return this.skuRepository.findByIdWithProductShop(id)
  }
}
