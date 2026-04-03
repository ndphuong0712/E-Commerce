import { CreateBrandSchema, GetBrandListSchema, UpdateBrandSchema } from '@module/brand/brand.schema'
import z from 'zod'

export type CreateBrand = z.infer<typeof CreateBrandSchema>
export type UpdateBrand = z.infer<typeof UpdateBrandSchema>
export type GetBrandList = z.infer<typeof GetBrandListSchema>
