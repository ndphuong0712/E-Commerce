import { EnvType } from '@common/config/env.config'
import { RegisterBodyType, SendOtpBodyType } from '@module/auth/auth.dto'
import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PrismaService } from '@shared/service/prisma.service'
import { addMinutes } from 'date-fns'
import { VerificationCode } from 'prisma/generated/prisma'

@Injectable()
export class AuthRepository {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService<EnvType>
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

  findVerificationCode(data: Pick<VerificationCode, 'email' | 'type' | 'code'>) {
    return this.prismaService.verificationCode.findUnique({
      where: { email_type: { email: data.email, type: data.type }, code: data.code }
    })
  }

  async deleteVerificationCode(id: number) {
    await this.prismaService.verificationCode.delete({ where: { id } })
  }

  createUser(data: RegisterBodyType) {
    return this.prismaService.user.create({
      data: { email: data.email, password: data.password, name: data.name },
      omit: { password: true }
    })
  }
}
