import { Tx } from '@common/type/prisma.type'
import { PaymentRepository } from '@module/payment/payment.repository'
import { CreatePayment, UpdatePayment } from '@module/payment/payment.type'
import { Injectable } from '@nestjs/common'

@Injectable()
export class PaymentService {
  constructor(private readonly paymentRepository: PaymentRepository) {}

  create(input: CreatePayment, tx?: Tx) {
    return this.paymentRepository.create(input, tx)
  }

  findById(id: number) {
    return this.paymentRepository.findById(id)
  }

  update(id: number, input: UpdatePayment, tx?: Tx) {
    return this.paymentRepository.update(id, input, tx)
  }
}
