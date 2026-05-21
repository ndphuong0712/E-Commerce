import { PaginationQuerySchema } from '@common/schema/pagination.schema'
import z from 'zod'

export const OrderStatusSchema = z.enum(['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURNED'])

export const OrderItemSchema = z.object({
  id: z.number(),
  orderId: z.number(),
  quantity: z.number(),
  productName: z.string(),
  skuPrice: z.number(),
  skuImage: z.string(),
  skuValue: z.string(),
  skuId: z.number(),
  productId: z.number()
})

export const CreateOrderSchema = z
  .object({
    paymentMethod: z.enum(['CASH_ON_DELIVERY', 'BANK_TRANSFER']),
    receiverName: z.string().min(1),
    receiverPhone: z.string().min(1),
    receiverAddress: z.string().min(1),
    item: z
      .object({
        skuId: z.number().int().positive(),
        quality: z.number().int().positive()
      })
      .optional(),
    cartItems: z
      .array(
        z.object({
          cartItemId: z.number().int().positive()
        })
      )
      .optional()
  })
  .superRefine((val, ctx) => {
    if (val.item && val.cartItems) {
      ctx.addIssue({
        code: 'custom',
        path: ['item'],
        message: "Only one of 'item' or 'cartItems' is required"
      })
      ctx.addIssue({
        code: 'custom',
        path: ['cartItems'],
        message: "Only one of 'item' or 'cartItems' is required"
      })
    } else if (!val.item && !val.cartItems) {
      ctx.addIssue({
        code: 'custom',
        path: ['item'],
        message: "Either 'item' or 'cartItems' is required"
      })
      ctx.addIssue({
        code: 'custom',
        path: ['cartItems'],
        message: "Either 'item' or 'cartItems' is required"
      })
    }
  })

export const FindOrderListSchema = PaginationQuerySchema.extend({
  status: OrderStatusSchema.optional().catch(undefined)
})
