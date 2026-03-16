import { Permission } from '@module/permission/permission.type'
import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'

import { TokenService } from '@shared/service/token.service'
import { Request } from 'express'

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    private readonly tokenService: TokenService,
    private readonly prismaService: PrismaService
  ) {}
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>()
    const accessToken = request.headers.authorization?.split(' ')[1]
    if (!accessToken) {
      throw new UnauthorizedException({ error: 'Missing access token' })
    }
    const payload = await this.tokenService.verifyAccessToken(accessToken)
    const path = request.route.path
    const method = request.method as Permission['method']
    const role = await this.prismaService.role.findUnique({
      where: { id: payload.roleId },
      include: { permissions: { where: { deletedAt: null, path, method } } }
    })
    if (role?.permissions.length! > 0) {
      ;(request as any).user = payload
      return true
    }
    throw new ForbiddenException({ error: 'Access denied' })
  }
}
