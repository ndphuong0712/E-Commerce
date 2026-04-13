import { SkuRepository } from '@module/sku/sku.repository'
import { SkuService } from '@module/sku/sku.service'
import { Module } from '@nestjs/common'

@Module({
  providers: [SkuService, SkuRepository],
  exports: [SkuService]
})
export class SkuModule {}
