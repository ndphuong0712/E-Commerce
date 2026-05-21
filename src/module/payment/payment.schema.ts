import z from 'zod'

export const PaymentSchema = z.object({
  id: z.number(),
  userId: z.number(),
  method: z.enum(['CASH_ON_DELIVERY', 'BANK_TRANSFER']),
  status: z.enum(['PENDING', 'PAID', 'FAILED', 'CANCELLED', 'REFUNDED']),
  totalAmount: z.number(),
  createdAt: z.date(),
  updatedAt: z.date()
})
