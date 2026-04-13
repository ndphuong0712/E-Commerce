import { CreateSkuSchema, SkuInputSchema, SkuSchema } from '@module/sku/sku.schema'
import z from 'zod'

export type Sku = z.infer<typeof SkuSchema>
export type SkuInput = z.infer<typeof SkuInputSchema>
export type CreateSku = z.infer<typeof CreateSkuSchema>
