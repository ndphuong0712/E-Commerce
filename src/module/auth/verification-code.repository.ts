import { Env } from '@common/config/env.config'
import { Tx } from '@common/type/prisma.type'

import { CreateVerificationCode, FindVerificationCode } from '@module/auth/auth.type'
import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'

import { PrismaService } from '@shared/service/prisma.service'
import { addMinutes } from 'date-fns'

@Injectable()
export class VerificationCodeRepository {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService<Env>
  ) {}

  create(data: CreateVerificationCode) {
    const { code, email, type } = data
    const expiresAt = addMinutes(new Date(), this.configService.get('OTP_EXPIRES_IN_MINUTES') as number)
    return this.prismaService.verificationCode.upsert({
      where: { email_type: { email, type } },
      update: { code, expiresAt },
      create: { email, type, code, expiresAt }
    })
  }

  find(data: FindVerificationCode) {
    const { code, email, type } = data
    return this.prismaService.verificationCode.findUnique({
      where: { email_type: { email, type }, code }
    })
  }

  delete(id: number, tx: Tx = this.prismaService.client) {
    return tx.verificationCode.delete({ where: { id } })
  }
}
