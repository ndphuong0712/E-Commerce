import { CreateCartItem, UpdateCartItem } from '@module/cart-item/cart-item.type'
import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class CartItemRepository {
  constructor(private readonly prismaService: PrismaService) {}

  create(userId: number, data: CreateCartItem) {
    return this.prismaService.cartItem.upsert({
      where: {
        skuId_userId: {
          skuId: data.skuId,
          userId
        }
      },
      update: {
        quality: {
          increment: data.quality
        }
      },
      create: {
        ...data,
        userId
      }
    })
  }

  update(id: number, data: UpdateCartItem) {
    return this.prismaService.cartItem.update({
      where: { id },
      data
    })
  }

  deleteMany(userId: number, ids: number[]) {
    return this.prismaService.cartItem.deleteMany({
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
}
