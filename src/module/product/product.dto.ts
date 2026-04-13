import {
  CreateProductInputSchema,
  FindProductListInputSchema,
  UpdateProductInputSchema
} from '@module/product/product.schema'
import { createZodDto } from 'nestjs-zod'

export class CreateProductDto extends createZodDto(CreateProductInputSchema) {}
export class UpdateProductDto extends createZodDto(UpdateProductInputSchema) {}
export class FindProductListDto extends createZodDto(FindProductListInputSchema) {}
