import { CreateOrderSchema, FindOrderListSchema, OrderItemSchema, OrderStatusSchema } from '@module/order/order.schema'
import z from 'zod'

export type OrderItem = z.infer<typeof OrderItemSchema>
export type CreateOrder = z.infer<typeof CreateOrderSchema>
export type FindOrderList = z.infer<typeof FindOrderListSchema>
export type OrderStatus = z.infer<typeof OrderStatusSchema>
