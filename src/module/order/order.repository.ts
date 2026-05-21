import { Tx } from '@common/type/prisma.type'
import { FindOrderList, OrderStatus } from '@module/order/order.type'
import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'
import { Prisma } from 'prisma/generated/prisma/client'
import { OrderFindManyArgs } from 'prisma/generated/prisma/models'

@Injectable()
export class OrderRepository {
  constructor(private readonly prismaService: PrismaService) {}

  create(data: Prisma.OrderCreateArgs['data'], tx: Tx = this.prismaService.client) {
    return tx.order.create({ data })
  }

  findById(id: number, userId: number) {
    return this.prismaService.order.findUnique({
      where: { id, userId, deletedAt: null },
      include: { orderItems: true }
    })
  }

  async findList(userId: number, query: FindOrderList) {
    const { page, limit, status } = query
    const skip = (page - 1) * limit

    const where: OrderFindManyArgs['where'] = {
      userId,
      deletedAt: null,
      status
    }

    const [data, total] = await Promise.all([
      this.prismaService.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { orderItems: true }
      }),
      this.prismaService.order.count({ where })
    ])

    return { data, total }
  }

  updateStatus(id: number, status: OrderStatus, tx: Tx = this.prismaService.client) {
    return tx.order.update({
      where: { id },
      data: { status }
    })
  }
}
