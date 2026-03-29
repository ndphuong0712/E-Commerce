import { CreateBrandSchema, GetBrandListSchema, UpdateBrandSchema } from './brand.schema'
import z from 'zod'

export type CreateBrand = z.infer<typeof CreateBrandSchema>
export type UpdateBrand = z.infer<typeof UpdateBrandSchema>
export type GetBrandList = z.infer<typeof GetBrandListSchema>
