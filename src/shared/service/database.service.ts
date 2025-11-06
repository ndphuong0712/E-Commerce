import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class DatabaseService {
  constructor(private readonly prismaService: PrismaService) {}

  async validateActiveUserOrThrow(userId: number) {
    const user = await this.prismaService.user.findUnique({ where: { id: userId } })
    if (!user) {
      throw new UnauthorizedException({ error: 'User not found' })
    }
    if (user.status === 'BANNED') {
      throw new ForbiddenException({ error: 'User has been banned' })
    }
    return user
  }
}
