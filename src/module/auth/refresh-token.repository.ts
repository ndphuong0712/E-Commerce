import { Tx } from '@common/type/prisma.type'
import { CreateRefreshToken } from '@module/auth/auth.type'
import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class RefreshTokenRepository {
  constructor(private readonly prismaService: PrismaService) {}

  create(data: CreateRefreshToken, tx: Tx = this.prismaService) {
    return tx.refreshToken.create({ data })
  }

  find(refreshToken: string) {
    return this.prismaService.refreshToken.findUnique({ where: { token: refreshToken } })
  }

  async revoke(token: string, tx: Tx = this.prismaService) {
    try {
      return await tx.refreshToken.update({ where: { token, revokedAt: null }, data: { revokedAt: new Date() } })
    } catch (err) {
      if (err.code === 'P2025') return null
      throw err
    }
  }

  revokeAllByDeviceId(deviceId: number, tx: Tx = this.prismaService) {
    return tx.refreshToken.updateMany({ where: { deviceId, revokedAt: null }, data: { revokedAt: new Date() } })
  }

  revokeAllByDeviceIds(deviceIds: number[], tx: Tx = this.prismaService) {
    return tx.refreshToken.updateMany({
      where: { deviceId: { in: deviceIds }, revokedAt: null },
      data: { revokedAt: new Date() }
    })
  }
}
