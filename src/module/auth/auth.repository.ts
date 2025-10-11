import { Env } from '@common/config/env.config'
import { SendOtpBodyType } from '@module/auth/auth.dto'
import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PrismaService } from '@shared/services/prisma.service'
import { addMinutes } from 'date-fns'

@Injectable()
export class AuthRepository {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService<Env>
  ) {}

  createVerificationCode(data: SendOtpBodyType & { code: string }) {
    const expiresAt = addMinutes(new Date(), this.configService.get('VERIFY_EMAIL_OTP_EXPIRES_IN_MINUTES') as number)
    return this.prismaService.verificationCode.upsert({
      where: {
        email_type: {
          email: data.email,
          type: data.type
        }
      },
      update: { code: data.code, expiresAt },
      create: {
        email: data.email,
        type: data.type,
        code: data.code,
        expiresAt
      }
    })
  }
}
