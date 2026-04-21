import { CreateCartItemSchema, UpdateCartItemSchema } from '@module/cart-item/cart-item.schema'
import z from 'zod'

export type CreateCartItem = z.infer<typeof CreateCartItemSchema>
export type UpdateCartItem = z.infer<typeof UpdateCartItemSchema>
