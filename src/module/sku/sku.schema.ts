import z from 'zod'

export const SkuSchema = z.object({
  id: z.int(),
  value: z.string().min(1),
  price: z.number().min(0),
  stock: z.int().min(0),
  image: z.string(),
  productId: z.int(),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullable()
})

export const SkuInputSchema = SkuSchema.pick({ image: true, price: true, stock: true, value: true })
export const CreateSkuSchema = SkuSchema.pick({ image: true, price: true, stock: true, value: true, productId: true })
