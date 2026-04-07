import { CreateShopSchema, UpdateShopForAdminSchema, UpdateShopSchema } from '@module/shop/shop.schema'
import z from 'zod'

export type CreateShop = z.infer<typeof CreateShopSchema>
export type UpdateShop = z.infer<typeof UpdateShopSchema>
export type UpdateShopForAdmin = z.infer<typeof UpdateShopForAdminSchema>
