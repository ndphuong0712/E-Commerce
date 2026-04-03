import { createZodDto } from 'nestjs-zod'
import { CreateShopSchema, UpdateShopSchema } from '@module/shop/shop.schema'

export class CreateShopDto extends createZodDto(CreateShopSchema) {}
export class UpdateShopDto extends createZodDto(UpdateShopSchema) {}
