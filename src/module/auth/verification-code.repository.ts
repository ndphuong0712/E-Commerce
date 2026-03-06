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
    const expiresAt = addMinutes(new Date(), this.configService.get('OTP_EXPIRES_IN_MINUTES') as number)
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

  find(data: FindVerificationCode) {
    return this.prismaService.verificationCode.findUnique({
      where: { email_type: { email: data.email, type: data.type }, code: data.code }
    })
  }

  async delete(id: number, tx: Tx = this.prismaService) {
    try {
      return await tx.verificationCode.delete({ where: { id } })
    } catch (err) {
      if (err.code === 'P2025') return null
      throw err
    }
  }
}
