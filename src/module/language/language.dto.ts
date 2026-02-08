import LanguageSchema from '@common/model/language.model'
import { createZodDto } from 'nestjs-zod'
import z from 'zod'

const CreateLanguageBodySchema = LanguageSchema.pick({ id: true, name: true })
const UpdateLanguageBodySchema = LanguageSchema.pick({ name: true })
const UpdateLangudageParamSchema = z.object({ languageId: z.string() })
const DeleteLanguageQuerySchema = z.object({ hard: z.coerce.boolean().default(false) })

export type CreateLanguageBodyType = z.infer<typeof CreateLanguageBodySchema>
export type UpdateLanguageType = z.infer<typeof UpdateLanguageBodySchema & typeof UpdateLangudageParamSchema>

export class CreateLanguageBodyDto extends createZodDto(CreateLanguageBodySchema) {}
export class UpdateLanguageBodyDto extends createZodDto(UpdateLanguageBodySchema) {}
export class UpdateLanguageParamDto extends createZodDto(UpdateLangudageParamSchema) {}
export class DeleteLanguageParamDto extends UpdateLanguageParamDto {}
export class RestoreLanguageParamDto extends UpdateLanguageParamDto {}
export class DeleteLanguageQueryDto extends createZodDto(DeleteLanguageQuerySchema) {}
export class GetLanguageParamDto extends UpdateLanguageParamDto {}
