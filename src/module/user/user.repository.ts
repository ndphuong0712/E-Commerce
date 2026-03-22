import { UserFindManyArgs } from './../../../prisma/generated/prisma/models/User'
import { Tx } from '@common/type/prisma.type'
import { UpdateMyProfile } from '@module/profile/profile.type'
import { CreateUser, GetUserListForAdmin, UpdatePasswordByEmail } from '@module/user/user.type'
import { Injectable } from '@nestjs/common'

import { PrismaService } from '@shared/service/prisma.service'
import { Prisma } from 'prisma/generated/prisma/client'

@Injectable()
export class UserRepository {
  constructor(private readonly prismaService: PrismaService) {}

  create(data: CreateUser, tx: Tx = this.prismaService.client) {
    return tx.user.create({
      data: {
        email: data.email,
        password: data.password,
        name: data.name,
        roleId: data.roleId ?? 3,
        status: data.status ?? 'ACTIVE'
      },
      omit: { password: true }
    })
  }

  findByEmail(email: string, tx: Tx = this.prismaService.client) {
    return tx.user.findUnique({ where: { email } })
  }

  findById(id: number, options?: Partial<Prisma.UserFindUniqueArgs>) {
    return this.prismaService.user.findUnique({ ...options, where: { ...options?.where, id } })
  }

  async findList(data: GetUserListForAdmin) {
    const { search, roleId, status, page, limit } = data
    const whereQuery: Prisma.UserFindManyArgs['where'] = {
      AND: [
        { status, roleId },
        {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } }
          ]
        }
      ]
    }
    const [items, total] = await Promise.all([
      this.prismaService.user.findMany({
        where: whereQuery,
        omit: { password: true, totpSecret: true },
        include: { role: true },
        skip: (page - 1) * limit,
        take: limit
      }),
      this.prismaService.user.count({
        where: whereQuery
      })
    ])
    return { items, total }
  }

  async existsByRoleId(roleId: number) {
    const user = await this.prismaService.user.findFirst({ where: { roleId } })
    return !!user
  }

  update(options: Prisma.UserUpdateArgs, tx: Tx = this.prismaService.client) {
    return tx.user.update(options)
  }

  delete(id: number) {
    return this.prismaService.user.softDelete(id)
  }
}
