import { createZodDto } from 'nestjs-zod'
import { CreatePresignedUrlSchema } from '@module/media/media.schema'

export class CreatePresignedUrlDto extends createZodDto(CreatePresignedUrlSchema) {}
