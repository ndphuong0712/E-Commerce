import { Module } from '@nestjs/common'
import { CartItemController } from '@module/cart-item/cart-item.controller'
import { CartItemRepository } from '@module/cart-item/cart-item.repository'
import { CartItemService } from '@module/cart-item/cart-item.service'
import { SkuModule } from '@module/sku/sku.module'

@Module({
  imports: [SkuModule],
  controllers: [CartItemController],
  providers: [CartItemService, CartItemRepository],
  exports: [CartItemService]
})
export class CartItemModule {}
