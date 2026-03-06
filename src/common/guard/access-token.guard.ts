import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common'

import { TokenService } from '@shared/service/token.service'

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(private readonly tokenService: TokenService) {}
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest()
    const accessToken = request.headers.authorization?.split(' ')[1]
    if (!accessToken) {
      throw new UnauthorizedException({ error: 'Missing access token' })
    }
    const payload = await this.tokenService.verifyAccessToken(accessToken)
    request.user = payload
    return true
  }
}
