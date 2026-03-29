import { createZodDto } from 'nestjs-zod'
import { CreateBrandSchema, GetBrandListSchema, UpdateBrandSchema } from './brand.schema'

export class CreateBrandDto extends createZodDto(CreateBrandSchema) {}
export class UpdateBrandDto extends createZodDto(UpdateBrandSchema) {}
export class GetBrandListDto extends createZodDto(GetBrandListSchema) {}
