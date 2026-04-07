import { z } from 'zod'

export const ShopSchema = z.object({
  id: z.int(),
  ownerId: z.int(),
  name: z.string().min(1),
  description: z.string(),
  logo: z.string().min(1).nullable(),
  address: z.string().min(1),
  phoneNumber: z.string().regex(/^0\d{9}$/),
  status: z.enum(['INACTIVE', 'ACTIVE', 'BANNED']),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullable()
})

export const CreateShopSchema = ShopSchema.pick({
  name: true,
  description: true,
  logo: true,
  address: true,
  phoneNumber: true
})

export const UpdateShopSchema = ShopSchema.pick({
  name: true,
  description: true,
  logo: true,
  address: true,
  phoneNumber: true
}).extend({ status: z.enum(['INACTIVE', 'ACTIVE']) })

export const UpdateShopForAdminSchema = ShopSchema.pick({
  name: true,
  description: true,
  logo: true,
  address: true,
  phoneNumber: true,
  status: true
})
