import { Tx } from '@common/type/prisma.type'
import { CreateCartItem, UpdateCartItem } from '@module/cart-item/cart-item.type'
import { Injectable } from '@nestjs/common'
import { CartItemRepository } from '@module/cart-item/cart-item.repository'
import { ERROR } from '@common/constant/error.constant'
import { SkuService } from '@module/sku/sku.service'

@Injectable()
export class CartItemService {
  constructor(
    private readonly cartItemRepository: CartItemRepository,
    private readonly skuService: SkuService
  ) {}

  async create(userId: number, data: CreateCartItem, tx?: Tx) {
    const sku = await this.skuService.findByIdWithProductShop(data.skuId)
    if (!sku) throw ERROR.SKU_NOT_FOUND()

    const existingCartItem = await this.cartItemRepository.findBySkuIdAndUserId(data.skuId, userId)
    const totalQuantity = (existingCartItem?.quantity || 0) + data.quantity

    if (sku.stock < totalQuantity) throw ERROR.INSUFFICIENT_STOCK()

    return this.cartItemRepository.create(userId, data, tx)
  }

  async update(id: number, userId: number, data: UpdateCartItem, tx?: Tx) {
    const cartItem = await this.cartItemRepository.findById(id)

    if (!cartItem) {
      throw ERROR.CART_ITEM_NOT_FOUND()
    }

    if (cartItem.userId !== userId) {
      throw ERROR.CART_ITEM_FORBIDDEN()
    }

    const sku = await this.skuService.findByIdWithProductShop(cartItem.skuId)
    if (!sku) throw ERROR.SKU_NOT_FOUND()
    if (sku.stock < data.quantity) throw ERROR.INSUFFICIENT_STOCK()

    const updatedCartITem = await this.cartItemRepository.update(id, data, tx)
    if (!updatedCartITem) {
      throw ERROR.CART_ITEM_NOT_FOUND()
    }
    return updatedCartITem
  }

  async delete(id: number, tx?: Tx) {
    return this.cartItemRepository.delete(id, tx)
  }

  async deleteMany(userId: number, ids: number[], tx?: Tx) {
    const data = await this.cartItemRepository.deleteMany(userId, ids, tx)
    return `Delete ${data.count} cart items successfully`
  }

  async findAll(userId: number) {
    const cartItems = await this.cartItemRepository.findByUserId(userId)
    const groupedMap = new Map<number, typeof cartItems>()
    for (const item of cartItems) {
      const shopId = item.sku.product.shop.id
      if (!groupedMap.has(shopId)) {
        groupedMap.set(shopId, [])
      }
      groupedMap.get(shopId)!.push(item)
    }
    return Array.from(groupedMap.values())
  }

  findByIdWithSkuProductShop(id: number) {
    return this.cartItemRepository.findByIdWithSkuProductShop(id)
  }
}
