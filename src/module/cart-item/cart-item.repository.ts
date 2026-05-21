import { Tx } from '@common/type/prisma.type'
import { CreateCartItem, UpdateCartItem } from '@module/cart-item/cart-item.type'
import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class CartItemRepository {
  constructor(private readonly prismaService: PrismaService) {}

  create(userId: number, data: CreateCartItem, tx: Tx = this.prismaService.client) {
    return tx.cartItem.upsert({
      where: {
        skuId_userId: {
          skuId: data.skuId,
          userId
        }
      },
      update: {
        quantity: {
          increment: data.quantity
        }
      },
      create: {
        ...data,
        userId
      }
    })
  }

  update(id: number, data: UpdateCartItem, tx: Tx = this.prismaService.client) {
    return tx.cartItem.update({
      where: { id },
      data
    })
  }

  delete(id: number, tx: Tx = this.prismaService.client) {
    return tx.cartItem.delete({ where: { id } })
  }

  deleteMany(userId: number, ids: number[], tx: Tx = this.prismaService.client) {
    return tx.cartItem.deleteMany({
      where: {
        id: { in: ids },
        userId
      }
    })
  }

  findByUserId(userId: number) {
    return this.prismaService.cartItem.findMany({
      where: {
        userId,
        sku: {
          deletedAt: null,
          product: { deletedAt: null, status: 'ACTIVE', shop: { deletedAt: null, status: 'ACTIVE' } }
        }
      },
      include: {
        sku: {
          include: {
            product: {
              include: {
                shop: true
              }
            }
          }
        }
      },
      orderBy: {
        updatedAt: 'desc'
      }
    })
  }

  findById(id: number) {
    return this.prismaService.cartItem.findUnique({
      where: { id },
      include: { sku: true }
    })
  }

  findByIdWithSkuProductShop(id: number) {
    return this.prismaService.cartItem.findUnique({
      where: {
        id,
        sku: { deletedAt: null, product: { deletedAt: null, shop: { deletedAt: null } } }
      },
      include: { sku: { include: { product: { include: { shop: true } } } } }
    })
  }

  findBySkuIdAndUserId(skuId: number, userId: number) {
    return this.prismaService.cartItem.findUnique({
      where: {
        skuId_userId: {
          skuId,
          userId
        }
      }
    })
  }
}
