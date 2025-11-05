import { APP_GUARD_KEY } from '@common/constant/guard.constant'
import { AccessTokenGuard } from '@common/guard/access-token.guard'
import { AppGuardMetadataType, GuardType } from '@common/type/guard.type'
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common'
import { Reflector } from '@nestjs/core'

@Injectable()
export class AppGuard implements CanActivate {
  private guardMap: Record<GuardType, CanActivate>
  constructor(
    private readonly reflector: Reflector,
    private readonly accessTokenGuard: AccessTokenGuard
  ) {
    this.guardMap = {
      None: { canActivate: () => true },
      BearerToken: this.accessTokenGuard
    }
  }
  async canActivate(context: ExecutionContext) {
    const appGuardMetadata = this.reflector.getAllAndOverride<AppGuardMetadataType | undefined>(APP_GUARD_KEY, [
      context.getHandler(),
      context.getClass()
    ])
    if (!appGuardMetadata || appGuardMetadata.guardTypes.length === 0) {
      return true
    }
    const guards = appGuardMetadata.guardTypes.map((guardType) => this.guardMap[guardType])
    if (appGuardMetadata.options.condition === 'And') {
      for (const guard of guards) {
        try {
          await guard.canActivate(context)
        } catch (err) {
          throw err
        }
      }
      return true
    } else {
      let lastError: any
      for (const guard of guards) {
        try {
          await guard.canActivate(context)
          return true
        } catch (err) {
          lastError = err
        }
      }
      return false
    }
  }
}
