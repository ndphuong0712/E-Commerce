import { createZodDto } from 'nestjs-zod'
import {
  CreateCartItemSchema,
  DeleteManyCartItemSchema,
  UpdateCartItemSchema
} from '@module/cart-item/cart-item.schema'

export class CreateCartItemDto extends createZodDto(CreateCartItemSchema) {}
export class UpdateCartItemDto extends createZodDto(UpdateCartItemSchema) {}
export class DeleteManyCartItemDto extends createZodDto(DeleteManyCartItemSchema) {}
