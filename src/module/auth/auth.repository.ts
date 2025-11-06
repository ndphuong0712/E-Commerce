import { EnvType } from '@common/config/env.config'
import { RegisterBodyType, SendOtpBodyType } from '@module/auth/auth.dto'
import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'

import { PrismaService } from '@shared/service/prisma.service'
import { addMinutes } from 'date-fns'
import { Device, Prisma, PrismaClient, RefreshToken, VerificationCode } from 'prisma/generated/prisma'
import { DefaultArgs } from 'prisma/generated/prisma/runtime/library'

@Injectable()
export class AuthRepository {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService<EnvType>
  ) {}

  findUserByEmail(
    email: string,
    tx?: Omit<
      PrismaClient<Prisma.PrismaClientOptions, never, DefaultArgs>,
      '$connect' | '$disconnect' | '$on' | '$transaction' | '$extends'
    >
  ) {
    if (!tx) {
      tx = this.prismaService
    }
    return tx.user.findUnique({ where: { email } })
  }

  createVerificationCode(data: SendOtpBodyType & { code: string }) {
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

  findVerificationCode(data: Pick<VerificationCode, 'email' | 'type' | 'code'>) {
    return this.prismaService.verificationCode.findUnique({
      where: { email_type: { email: data.email, type: data.type }, code: data.code }
    })
  }

  async deleteVerificationCode(
    id: number,
    tx?: Omit<
      PrismaClient<Prisma.PrismaClientOptions, never, DefaultArgs>,
      '$connect' | '$disconnect' | '$on' | '$transaction' | '$extends'
    >
  ) {
    try {
      if (!tx) {
        tx = this.prismaService
      }
      return await tx.verificationCode.delete({ where: { id } })
    } catch {
      return null
    }
  }

  async createUser(
    data: Pick<RegisterBodyType, 'name' | 'email' | 'password'>,
    tx?: Omit<
      PrismaClient<Prisma.PrismaClientOptions, never, DefaultArgs>,
      '$connect' | '$disconnect' | '$on' | '$transaction' | '$extends'
    >
  ) {
    try {
      if (!tx) {
        tx = this.prismaService
      }
      return await tx.user.create({
        data: { email: data.email, password: data.password, name: data.name },
        omit: { password: true }
      })
    } catch (err) {
      if (err.code === 'P2002') {
        return null
      }
      throw err
    }
  }

  createDeviceAndRefreshToken(
    data: {
      device: Pick<Device, 'userId' | 'userAgent' | 'ip'>
      refreshToken: Pick<RefreshToken, 'token' | 'expiresAt'>
    },
    tx?: Omit<
      PrismaClient<Prisma.PrismaClientOptions, never, DefaultArgs>,
      '$connect' | '$disconnect' | '$on' | '$transaction' | '$extends'
    >
  ) {
    if (!tx) {
      tx = this.prismaService
    }
    return tx.device.create({
      data: {
        userId: data.device.userId,
        userAgent: data.device.userAgent,
        ip: data.device.ip,
        refreshToken: { create: { token: data.refreshToken.token, expiresAt: data.refreshToken.expiresAt } }
      }
    })
  }

  findRefreshToken(refreshToken: string) {
    return this.prismaService.refreshToken.findUnique({ where: { token: refreshToken } })
  }

  async updateDevice(
    deviceId: number,
    data: Partial<Pick<Device, 'userAgent' | 'ip' | 'isActive'>>,
    tx?: Omit<
      PrismaClient<Prisma.PrismaClientOptions, never, DefaultArgs>,
      '$connect' | '$disconnect' | '$on' | '$transaction' | '$extends'
    >
  ) {
    if (!tx) {
      tx = this.prismaService
    }
    try {
      return await tx.device.update({ where: { id: deviceId }, data })
    } catch (err) {
      return null
    }
  }

  async updateRefreshToken(
    refreshTokenId: number,
    data: Pick<RefreshToken, 'expiresAt' | 'token'>,
    tx?: Omit<
      PrismaClient<Prisma.PrismaClientOptions, never, DefaultArgs>,
      '$connect' | '$disconnect' | '$on' | '$transaction' | '$extends'
    >
  ) {
    if (!tx) {
      tx = this.prismaService
    }
    try {
      return await tx.refreshToken.update({ where: { id: refreshTokenId }, data: data })
    } catch (err) {
      return null
    }
  }

  async deleteRefreshToken(
    refreshToken: string,
    tx?: Omit<
      PrismaClient<Prisma.PrismaClientOptions, never, DefaultArgs>,
      '$connect' | '$disconnect' | '$on' | '$transaction' | '$extends'
    >
  ) {
    if (!tx) {
      tx = this.prismaService
    }
    try {
      return await tx.refreshToken.delete({ where: { token: refreshToken } })
    } catch (err) {
      if (err.code === 'P2025') {
        return null
      }
      throw err
    }
  }

  deactivateAllDevicesByUserId(
    userId: number,
    tx?: Omit<
      PrismaClient<Prisma.PrismaClientOptions, never, DefaultArgs>,
      '$connect' | '$disconnect' | '$on' | '$transaction' | '$extends'
    >
  ) {
    if (!tx) {
      tx = this.prismaService
    }
    return this.prismaService.device.updateManyAndReturn({
      where: { userId },
      data: { isActive: false }
    })
  }

  deleteRefreshTokensByDeviceIds(
    deviceIds: number[],
    tx?: Omit<
      PrismaClient<Prisma.PrismaClientOptions, never, DefaultArgs>,
      '$connect' | '$disconnect' | '$on' | '$transaction' | '$extends'
    >
  ) {
    if (!tx) {
      tx = this.prismaService
    }
    return this.prismaService.refreshToken.deleteMany({ where: { deviceId: { in: deviceIds } } })
  }

  async updatePassword(
    email: string,
    password: string,
    tx?: Omit<
      PrismaClient<Prisma.PrismaClientOptions, never, DefaultArgs>,
      '$connect' | '$disconnect' | '$on' | '$transaction' | '$extends'
    >
  ) {
    try {
      if (!tx) {
        tx = this.prismaService
      }
      return await tx.user.update({ where: { email }, data: { password } })
    } catch {
      return null
    }
  }

  findUserById(id: number) {
    return this.prismaService.user.findUnique({ where: { id } })
  }

  async updateTotpSecret(
    userId: number,
    totpSecret: string | null,
    tx?: Omit<
      PrismaClient<Prisma.PrismaClientOptions, never, DefaultArgs>,
      '$connect' | '$disconnect' | '$on' | '$transaction' | '$extends'
    >
  ) {
    try {
      if (!tx) {
        tx = this.prismaService
      }
      return await this.prismaService.user.update({ where: { id: userId }, data: { totpSecret } })
    } catch {
      return null
    }
  }
}
