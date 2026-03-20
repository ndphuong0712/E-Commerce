import { Tx } from '@common/type/prisma.type'
import { CreateDevice, UpdateDevice } from '@module/auth/auth.type'
import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class DeviceRepository {
  constructor(private readonly prismaService: PrismaService) {}

  create(data: CreateDevice, tx: Tx = this.prismaService.client) {
    return tx.device.create({ data })
  }

  update(id: number, data: UpdateDevice, tx: Tx = this.prismaService.client) {
    return tx.device.update({ where: { id }, data })
  }

  deactivateAllByUserId(userId: number, tx: Tx = this.prismaService.client) {
    return tx.device.updateManyAndReturn({
      where: { userId },
      data: { isActive: false }
    })
  }
}
