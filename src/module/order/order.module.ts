import { CartItemModule } from '@module/cart-item/cart-item.module'
import { OrderController } from '@module/order/order.controller'
import { OrderRepository } from '@module/order/order.repository'
import { OrderService } from '@module/order/order.service'
import { PaymentModule } from '@module/payment/payment.module'
import { SkuModule } from '@module/sku/sku.module'
import { Module } from '@nestjs/common'

@Module({
  imports: [SkuModule, CartItemModule, PaymentModule],
  controllers: [OrderController],
  providers: [OrderService, OrderRepository],
  exports: [OrderService]
})
export class OrderModule {}
