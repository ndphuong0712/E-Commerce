import { Tx } from '@common/type/prisma.type'
import { UpdateMyProfile } from '@module/profile/profile.type'
import { CreateUser, UpdatePasswordByEmail } from '@module/user/user.type'
import { Injectable } from '@nestjs/common'

import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class UserRepository {
  constructor(private readonly prismaService: PrismaService) {}

  create(data: CreateUser, tx: Tx = this.prismaService.client) {
    return tx.user.create({
      data: { email: data.email, password: data.password, name: data.name, roleId: data.roleId ?? 3 },
      omit: { password: true }
    })
  }

  findByEmail(email: string, tx: Tx = this.prismaService.client) {
    return tx.user.findUnique({ where: { email } })
  }

  findById(id: number) {
    return this.prismaService.user.findUnique({ where: { id } })
  }

  updatePasswordByEmail(data: UpdatePasswordByEmail, tx: Tx = this.prismaService.client) {
    return tx.user.update({ where: { email: data.email }, data: { password: data.password } })
  }

  updateTotpSecret(id: number, totpSecret: string | null, tx: Tx = this.prismaService.client) {
    return tx.user.update({ where: { id }, data: { totpSecret } })
  }

  findProfileById(id: number) {
    return this.prismaService.user.findUnique({
      where: { id },
      omit: { password: true, totpSecret: true }
    })
  }

  updateProfile(id: number, data: UpdateMyProfile) {
    return this.prismaService.user.update({
      where: { id },
      data,
      omit: { password: true, totpSecret: true }
    })
  }

  updatePassword(id: number, password: string) {
    return this.prismaService.user.update({ where: { id }, data: { password } })
  }
}
