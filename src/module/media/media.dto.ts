import { createZodDto } from 'nestjs-zod'
import { CreatePresignedUrlSchema } from './media.schema'

export class CreatePresignedUrlDto extends createZodDto(CreatePresignedUrlSchema) {}
