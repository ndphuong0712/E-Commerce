import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/services/prisma.service'

@Injectable()
export class UserRepository {
  constructor(private readonly prismaService: PrismaService) {}
  findUserByEmail(email: string) {
    return this.prismaService.user.findUnique({ where: { email } })
  }
}
