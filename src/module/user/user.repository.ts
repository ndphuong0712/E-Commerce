import { Tx } from '@common/type/prisma.type'
import { UpdateMyProfile } from '@module/profile/profile.type'
import { CreateUser, UpdatePasswordByEmail } from '@module/user/user.type'
import { Injectable } from '@nestjs/common'

import { PrismaService } from '@shared/service/prisma.service'
import { Prisma } from 'prisma/generated/prisma/client'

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

  findById(id: number, options?: Partial<Prisma.UserFindUniqueArgs>) {
    return this.prismaService.user.findUnique({ ...options, where: { ...options?.where, id } })
  }

  update(options: Prisma.UserUpdateArgs, tx: Tx = this.prismaService.client) {
    return tx.user.update(options)
  }
}
