import { ERROR } from '@common/constant/error.constant'
import { Permission } from '@module/permission/permission.type'
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'

import { TokenService } from '@shared/service/token.service'
import { Request } from 'express'

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    private readonly tokenService: TokenService,
    protected readonly prismaService: PrismaService
  ) {}
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>()
    const accessToken = request.headers.authorization?.split(' ')[1]
    if (!accessToken) {
      throw ERROR.MISSING_ACCESS_TOKEN()
    }
    const payload = await this.tokenService.verifyAccessToken(accessToken)
    const path = request.route.path
    const method = request.method as Permission['method']
    const role = await this.prismaService.role.findUnique({
      where: { id: payload.roleId },
      include: { permissions: { where: { deletedAt: null, path, method } } }
    })
    ;(request as any).tmp = payload
    if (role?.permissions.length! > 0) {
      ;(request as any).user = payload
      return true
    }
    throw ERROR.ACCESS_DENIED()
  }
}
