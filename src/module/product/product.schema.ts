import { PaginationQuerySchema } from '@common/schema/pagination.schema'
import generateSkus from '@common/utils/generate-skus'
import { SkuInputSchema } from '@module/sku/sku.schema'
import z from 'zod'

export const ProductSchema = z.object({
  id: z.int(),
  name: z.string().min(1),
  description: z.string(),
  basePrice: z.number().min(0),
  virtualPrice: z.number().min(0),
  brandId: z.int().nullable(),
  shopId: z.int(),
  medias: z.string().array(),
  thumbnail: z.string(),
  status: z.enum(['DRAFT', 'ACTIVE']),
  variants: z
    .object({
      value: z.string().min(1),
      options: z.string().min(1).array()
    })
    .array()
    .min(1),
  inStock: z.boolean(),
  createdById: z.int(),
  updatedById: z.int(),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullable()
})

export const CreateProductSchema = ProductSchema.pick({
  name: true,
  description: true,
  basePrice: true,
  virtualPrice: true,
  brandId: true,
  shopId: true,
  medias: true,
  thumbnail: true,
  variants: true,
  inStock: true,
  createdById: true,
  status: true
}).extend({
  categories: z.int().min(1).array(),
  skus: SkuInputSchema.array().min(1)
})

export const CreateProductInputSchema = CreateProductSchema.omit({
  shopId: true,
  inStock: true,
  createdById: true
}).superRefine((value, ctx) => {
  const variantSet = new Set(value.variants.map((item) => item.value))
  if (variantSet.size !== value.variants.length) {
    ctx.addIssue({
      code: 'custom',
      path: ['variants'],
      message: 'Invalid variants'
    })
  } else {
    const checkVariantOption = value.variants.every((item) => {
      const optionSet = new Set(item.options)
      if (optionSet.size !== item.options.length) return false
      return true
    })
    if (!checkVariantOption) {
      ctx.addIssue({
        code: 'custom',
        path: ['variants'],
        message: 'Invalid variants'
      })
    }
  }
  const skuSet = new Set(value.skus.map((item) => item.value))
  if (skuSet.size !== value.skus.length) {
    ctx.addIssue({
      code: 'custom',
      path: ['skus'],
      message: 'Invalid skus'
    })
  }
  const skuValues = generateSkus(value.variants)
  if (skuValues.length !== value.skus.length) {
    ctx.addIssue({
      code: 'custom',
      path: ['skus'],
      message: 'Invalid skus'
    })
  } else {
    for (let i = 0; i < skuValues.length; i++) {
      if (skuValues[i] !== value.skus[i].value) {
        ctx.addIssue({
          code: 'custom',
          path: ['skus'],
          message: 'Invalid skus'
        })
        break
      }
    }
  }
})

export const UpdateProductInputSchema = CreateProductInputSchema

export const UpdateProductSchema = ProductSchema.pick({
  name: true,
  description: true,
  basePrice: true,
  virtualPrice: true,
  brandId: true,
  medias: true,
  thumbnail: true,
  variants: true,
  inStock: true,
  updatedById: true,
  status: true
}).extend({ categories: z.int().min(1).array() })

export const FindProductListSchema = z
  .object({
    name: z.string().min(1).optional().catch(undefined),
    shopId: z.coerce.number().int().min(1).optional().catch(undefined),
    brandId: z.coerce.number().int().min(1).nullable().optional().catch(undefined),
    status: z.enum(['DRAFT', 'ACTIVE']).optional().catch(undefined),
    inStock: z.preprocess((value) => {
      if (value === 'true') return true
      if (value === 'false') return false
      return undefined
    }, z.boolean().optional()),
    categories: z.preprocess((value) => {
      if (!value) return []
      if (Array.isArray(value)) return value
      return [value]
    }, z.coerce.number().int().min(1).array()),
    minPrice: z.coerce.number().int().min(0).optional().catch(undefined),
    maxPrice: z.coerce.number().int().min(0).optional().catch(undefined),
    sortBy: z.enum(['newest', 'bestSelling', 'priceAsc', 'priceDesc']).optional().catch('bestSelling'),
    shopStatus: z.enum(['ACTIVE']).optional()
  })
  .refine(
    (value) => {
      if (value.maxPrice !== undefined && value.minPrice !== undefined && value.maxPrice < value.minPrice) {
        return false
      }
      return true
    },
    { error: 'Max price cannot be less than min price', path: ['minPrice - maxPrice'] }
  )

export const FindProductListInputSchema = FindProductListSchema.omit({ shopStatus: true }).extend({
  ...PaginationQuerySchema.shape
})
