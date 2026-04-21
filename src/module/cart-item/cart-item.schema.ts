import z from 'zod'

export const CartItemSchema = z.object({
  id: z.number().int(),
  quality: z.number().int().min(1),
  skuId: z.number().int(),
  userId: z.number().int(),
  createdAt: z.date(),
  updatedAt: z.date()
})

export const CreateCartItemSchema = CartItemSchema.pick({
  skuId: true,
  quality: true
})

export const UpdateCartItemSchema = CartItemSchema.pick({
  quality: true
})

export const DeleteManyCartItemSchema = z.object({
  ids: z.array(z.number().int())
})
