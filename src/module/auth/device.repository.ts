import { Tx } from '@common/type/prisma.type'
import { CreateDevice, UpdateDevice } from '@module/auth/auth.type'
import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class DeviceRepository {
  constructor(private readonly prismaService: PrismaService) {}

  create(data: CreateDevice, tx: Tx = this.prismaService) {
    return tx.device.create({ data })
  }

  async update(id: number, data: UpdateDevice, tx: Tx = this.prismaService) {
    try {
      return await tx.device.update({ where: { id }, data })
    } catch (err) {
      if (err.code === 'P2025') return null
      throw err
    }
  }

  deactivateAllByUserId(userId: number, tx: Tx = this.prismaService) {
    return tx.device.updateManyAndReturn({
      where: { userId },
      data: { isActive: false }
    })
  }
}
