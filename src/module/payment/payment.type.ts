import { PaymentSchema } from '@module/payment/payment.schema'
import z from 'zod'

export type Payment = z.infer<typeof PaymentSchema>
export type CreatePayment = Pick<Payment, 'method' | 'totalAmount' | 'userId'>
export type UpdatePayment = Partial<Pick<Payment, 'status' | 'totalAmount'>>
