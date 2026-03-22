import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class DatabaseService {
  constructor(private readonly prismaService: PrismaService) {}

  async findUserById(id: number) {
    return this.prismaService.user.findUnique({ where: { id }, include: { role: true } })
  }

  async findRoleById(id: number) {
    return this.prismaService.role.findUnique({ where: { id } })
  }
}
