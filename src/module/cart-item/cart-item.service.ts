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

  async create(userId: number, data: CreateCartItem) {
    const sku = await this.skuService.findByIdWithProductShop(data.skuId)
    if (!sku) throw ERROR.SKU_NOT_FOUND()
    if (sku.stock < data.quality) throw ERROR.INSUFFICIENT_STOCK()
    return this.cartItemRepository.create(userId, data)
  }

  async update(id: number, userId: number, data: UpdateCartItem) {
    const cartItem = await this.cartItemRepository.findById(id)

    if (!cartItem) {
      throw ERROR.CART_ITEM_NOT_FOUND()
    }

    if (cartItem.userId !== userId) {
      throw ERROR.CART_ITEM_FORBIDDEN()
    }

    const sku = await this.skuService.findByIdWithProductShop(cartItem.skuId)
    if (!sku) throw ERROR.SKU_NOT_FOUND()
    if (sku.stock < data.quality) throw ERROR.INSUFFICIENT_STOCK()

    const updatedCartITem = await this.cartItemRepository.update(id, data)
    if (!updatedCartITem) {
      throw ERROR.CART_ITEM_NOT_FOUND()
    }
    return updatedCartITem
  }

  async deleteMany(userId: number, ids: number[]) {
    const data = await this.cartItemRepository.deleteMany(userId, ids)
    return `Delete ${data.count} cart items successfully`
  }

  async findAll(userId: number) {
    const cartItems = await this.cartItemRepository.findByUserId(userId)
    const groupedMap = new Map<number, (typeof cartItems)[number][]>()
    for (const item of cartItems) {
      const shopId = item.sku.product.shop.id
      if (!groupedMap.has(shopId)) {
        groupedMap.set(shopId, [])
      }
      groupedMap.get(shopId)!.push(item)
    }
    return Array.from(groupedMap.values())
  }
}
