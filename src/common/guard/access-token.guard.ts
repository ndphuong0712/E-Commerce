import { APP_GUARD_KEY } from '@common/constant/guard.constant'
import { AppGuardMetadataType } from '@common/type/guard.type'
import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { TokenService } from '@shared/service/token.service'

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    private readonly tokenService: TokenService,
    private readonly reflector: Reflector
  ) {}
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest()
    const accessToken = request.headers.authorization?.split(' ')[1]
    if (!accessToken) {
      throw new UnauthorizedException({ error: 'Missing access token' })
    }
    const payload = await this.tokenService.verifyAccessToken(accessToken)
    const appGuardMetadata = this.reflector.getAllAndOverride<AppGuardMetadataType>(APP_GUARD_KEY, [
      context.getHandler(),
      context.getClass()
    ])
    if (!appGuardMetadata.options.roles.includes(payload.role)) {
      throw new ForbiddenException({ error: 'Role not authorized' })
    }
    request.user = payload
    return true
  }
}
