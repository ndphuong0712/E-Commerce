import z from 'zod'

export const CartItemSchema = z.object({
  id: z.number().int(),
  quantity: z.number().int().min(1),
  skuId: z.number().int(),
  userId: z.number().int(),
  createdAt: z.date(),
  updatedAt: z.date()
})

export const CreateCartItemSchema = CartItemSchema.pick({
  skuId: true,
  quantity: true
})

export const UpdateCartItemSchema = CartItemSchema.pick({
  quantity: true
})

export const DeleteManyCartItemSchema = z.object({
  ids: z.array(z.number().int())
})
