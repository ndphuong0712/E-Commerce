import { DuplicateError } from '@common/error/duplicate.error'
import { Tx } from '@common/type/prisma.type'
import { ChangeMyPassword, UpdateMyProfile } from '@module/profile/profile.type'
import { CreateUser, UpdatePasswordByEmail } from '@module/user/user.type'
import { Injectable } from '@nestjs/common'

import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class UserRepository {
  constructor(private readonly prismaService: PrismaService) {}

  async create(data: CreateUser, tx: Tx = this.prismaService) {
    try {
      return await tx.user.create({
        data: { email: data.email, password: data.password, name: data.name, roleId: data.roleId ?? 3 },
        omit: { password: true }
      })
    } catch (err) {
      if (err.code === 'P2002') throw new DuplicateError()
      throw err
    }
  }

  findByEmail(email: string, tx: Tx = this.prismaService) {
    return tx.user.findUnique({ where: { email, deletedAt: null } })
  }

  findById(id: number) {
    return this.prismaService.user.findUnique({ where: { id, deletedAt: null } })
  }

  async updatePasswordByEmail(data: UpdatePasswordByEmail, tx: Tx = this.prismaService) {
    try {
      return await tx.user.update({ where: { email: data.email, deletedAt: null }, data: { password: data.password } })
    } catch (err) {
      if (err.code === 'P2025') return null
      throw err
    }
  }

  async updateTotpSecret(id: number, totpSecret: string | null, tx: Tx = this.prismaService) {
    try {
      return await tx.user.update({ where: { id, deletedAt: null }, data: { totpSecret } })
    } catch (err) {
      if (err.code === 'P2025') return null
      throw err
    }
  }

  findProfileById(id: number) {
    return this.prismaService.user.findUnique({
      where: { id, deletedAt: null },
      omit: { password: true, totpSecret: true }
    })
  }

  async updateProfile(id: number, data: UpdateMyProfile) {
    try {
      return await this.prismaService.user.update({
        where: { id, deletedAt: null },
        data,
        omit: { password: true, totpSecret: true }
      })
    } catch (err) {
      if (err.code === 'P2025') return null
      throw err
    }
  }

  async updatePassword(id: number, password: string) {
    try {
      return await this.prismaService.user.update({ where: { id, deletedAt: null }, data: { password } })
    } catch (err) {
      if (err.code === 'P2025') return null
      throw err
    }
  }
}
