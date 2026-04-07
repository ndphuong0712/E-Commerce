import { createZodDto } from 'nestjs-zod'
import { CreateShopSchema, UpdateShopForAdminSchema, UpdateShopSchema } from '@module/shop/shop.schema'

export class CreateShopDto extends createZodDto(CreateShopSchema) {}
export class UpdateShopDto extends createZodDto(UpdateShopSchema) {}
export class UpdateShopForAdminDto extends createZodDto(UpdateShopForAdminSchema) {}
