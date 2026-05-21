import { Module } from '@nestjs/common'
import { PaymentService } from '@module/payment/payment.service'
import { PaymentRepository } from '@module/payment/payment.repository'

@Module({
  providers: [PaymentService, PaymentRepository]
})
export class PaymentModule {}
