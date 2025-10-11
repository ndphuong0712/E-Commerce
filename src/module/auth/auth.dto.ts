import VerificationCodeSchema from '@common/model/verification-code.model'
import { createZodDto } from 'nestjs-zod'
import z from 'zod'

const SendOtpBodySchema = VerificationCodeSchema.pick({ email: true, type: true })

export type SendOtpBodyType = z.infer<typeof SendOtpBodySchema>
export class SendOtpBodyDto extends createZodDto(SendOtpBodySchema) {}
export class SendOtpResDto extends createZodDto(VerificationCodeSchema.omit({ id: true })) {}
