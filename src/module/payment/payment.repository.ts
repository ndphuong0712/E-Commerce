import { Tx } from '@common/type/prisma.type'
import { CreatePayment, UpdatePayment } from '@module/payment/payment.type'
import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class PaymentRepository {
  constructor(private readonly prismaService: PrismaService) {}

  create(data: CreatePayment, tx: Tx = this.prismaService.client) {
    return tx.payment.create({ data })
  }

  findById(id: number) {
    return this.prismaService.payment.findUnique({ where: { id }, include: { orders: true } })
  }

  update(id: number, data: UpdatePayment, tx: Tx = this.prismaService.client) {
    return tx.payment.update({ where: { id }, data })
  }
}
