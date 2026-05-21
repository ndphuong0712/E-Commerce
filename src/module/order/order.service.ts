import { ERROR } from '@common/constant/error.constant'
import { CartItemService } from '@module/cart-item/cart-item.service'
import { OrderRepository } from '@module/order/order.repository'
import { CreateOrder, FindOrderList, OrderItem } from '@module/order/order.type'
import { PaymentService } from '@module/payment/payment.service'
import { SkuService } from '@module/sku/sku.service'
import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class OrderService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly orderRepository: OrderRepository,
    private readonly skuService: SkuService,
    private readonly cartItemService: CartItemService,
    private readonly paymentService: PaymentService
  ) {}

  async findById(id: number, userId: number) {
    const order = await this.orderRepository.findById(id, userId)
    if (!order) throw ERROR.ORDER_NOT_FOUND()
    return order
  }

  async findList(userId: number, query: FindOrderList) {
    return this.orderRepository.findList(userId, query)
  }

  async cancel(id: number, userId: number) {
    const order = await this.findById(id, userId)

    if (order.status !== 'PENDING') {
      throw ERROR.ORDER_CANNOT_CANCEL()
    }

    const payment = await this.paymentService.findById(order.paymentId)

    if (!payment) {
      throw ERROR.PAYMENT_NOT_FOUND()
    }

    return this.prismaService.client.$transaction(async (tx) => {
      // Restore stock
      for (const item of order.orderItems) {
        await this.skuService.incrementStock(item.skuId, item.quantity, tx)
      }

      if (payment.orders.filter((order) => order.status !== 'CANCELLED').length > 1) {
        await this.paymentService.update(payment.id, { totalAmount: payment.totalAmount - order.totalAmount })
      } else {
        await this.paymentService.update(payment.id, { status: 'CANCELLED' })
      }

      // Update order status
      return this.orderRepository.updateStatus(id, 'CANCELLED', tx)
    })
  }

  async create(userId: number, input: CreateOrder) {
    const { paymentMethod, receiverName, receiverPhone, receiverAddress, item, cartItems } = input

    return this.prismaService.client.$transaction(async (tx) => {
      const ordersToCreate = new Map<
        number,
        { orderItemsData: Omit<OrderItem, 'id' | 'orderId'>[]; subtotalAmount: number; shippingFee: number }
      >()

      let paymentTotalAmount = 0

      if (item) {
        const shippingFee = 0
        const sku = await this.skuService.findByIdWithProductShop(item.skuId)
        if (!sku) throw ERROR.SKU_NOT_FOUND()
        if (sku.product.status === 'DRAFT' || sku.product.shop.status !== 'ACTIVE') throw ERROR.PRODUCT_NOT_FOUND()
        if (sku.stock < item.quality) throw ERROR.INSUFFICIENT_STOCK()

        const shopId = sku.product.shopId
        ordersToCreate.set(shopId, {
          orderItemsData: [
            {
              skuId: sku.id,
              productId: sku.productId,
              quantity: item.quality,
              productName: sku.product.name,
              skuPrice: sku.price,
              skuImage: sku.image,
              skuValue: sku.value
            }
          ],
          subtotalAmount: sku.price * item.quality,
          shippingFee
        })

        paymentTotalAmount = shippingFee + sku.price * item.quality
        // Update stock
        await this.skuService.decrementStock(sku.id, item.quality, tx)
      } else if (cartItems) {
        for (const cartItemInput of cartItems) {
          const shippingFee = 0
          const cartItem = await this.cartItemService.findByIdWithSkuProductShop(cartItemInput.cartItemId)

          if (!cartItem) throw ERROR.CART_ITEM_NOT_FOUND()
          if (cartItem.userId !== userId) throw ERROR.CART_ITEM_FORBIDDEN()
          if (cartItem.sku.product.status === 'DRAFT' || cartItem.sku.product.shop.status !== 'ACTIVE')
            throw ERROR.PRODUCT_NOT_FOUND()
          if (cartItem.sku.stock < cartItem.quantity) throw ERROR.INSUFFICIENT_STOCK()

          const shopId = cartItem.sku.product.shopId
          if (!ordersToCreate.has(shopId)) {
            ordersToCreate.set(shopId, { orderItemsData: [], subtotalAmount: 0, shippingFee })
          }

          const shopOrder = ordersToCreate.get(shopId)!
          shopOrder.orderItemsData.push({
            skuId: cartItem.skuId,
            productId: cartItem.sku.productId,
            quantity: cartItem.quantity,
            productName: cartItem.sku.product.name,
            skuPrice: cartItem.sku.price,
            skuImage: cartItem.sku.image,
            skuValue: cartItem.sku.value
          })

          shopOrder.subtotalAmount += cartItem.sku.price * cartItem.quantity

          paymentTotalAmount += shippingFee + shopOrder.subtotalAmount

          // Update stock
          await this.skuService.decrementStock(cartItem.skuId, cartItem.quantity, tx)

          // Delete cartItem
          await this.cartItemService.delete(cartItem.id, tx)
        }
      }
      const payment = await this.paymentService.create({
        userId,
        method: 'CASH_ON_DELIVERY',
        totalAmount: paymentTotalAmount
      })
      const createdOrders: any = []
      for (const [shopId, orderData] of ordersToCreate.entries()) {
        const totalAmount = orderData.subtotalAmount + orderData.shippingFee

        const order = await this.orderRepository.create(
          {
            userId,
            shopId,
            shipping_fee: orderData.shippingFee,
            paymentId: payment.id,
            subtotalAmount: orderData.subtotalAmount,
            totalAmount,
            receiverName,
            receiverPhone,
            receiverAddress,
            orderItems: {
              create: orderData.orderItemsData
            }
          },
          tx
        )
        createdOrders.push(order)
      }

      return createdOrders
    })
  }
}
