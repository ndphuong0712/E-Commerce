import { Module } from '@nestjs/common'
import { ProductController } from './product.controller'
import { ProductService } from './product.service'
import { ProductRepository } from '@module/product/product.repository'
import { SkuModule } from '@module/sku/sku.module'

@Module({
  imports: [SkuModule],
  controllers: [ProductController],
  providers: [ProductService, ProductRepository]
})
export class ProductModule {}
