import {
  CreateProductInputSchema,
  CreateProductSchema,
  FindProductListInputSchema,
  FindProductListSchema,
  ProductSchema,
  UpdateProductInputSchema,
  UpdateProductSchema
} from '@module/product/product.schema'
import z from 'zod'

export type Product = z.infer<typeof ProductSchema>
export type CreateProduct = z.infer<typeof CreateProductSchema>
export type CreateProductInput = z.infer<typeof CreateProductInputSchema>
export type UpdateProduct = z.infer<typeof UpdateProductSchema>
export type UpdateProductInput = z.infer<typeof UpdateProductInputSchema>
export type FindProductList = z.infer<typeof FindProductListSchema>
export type FindProductListInput = z.infer<typeof FindProductListInputSchema>
