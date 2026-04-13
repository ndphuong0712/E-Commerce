import { AccessTokenGuard } from '@common/guard/access-token.guard'
import { Permission } from '@module/permission/permission.type'
import { ExecutionContext, Injectable } from '@nestjs/common'
import { Request } from 'express'

@Injectable()
export class AccessTokenShopGuard extends AccessTokenGuard {
  async canActivate(context: ExecutionContext) {
    try {
      return await super.canActivate(context)
    } catch (err) {
      const request = context.switchToHttp().getRequest<Request>()
      const path = request.route.path
      const method = request.method as Permission['method']
      const userId = (request as any).tmp?.userId
      const shopIdHeader = request.headers['x-shop-id']
      const shopId = Number(shopIdHeader)
      if (userId && !isNaN(shopId) && shopId > 0) {
        const shopMember = await this.prismaService.shopMember.findUnique({
          where: { shopId_userId: { shopId, userId } },
          include: { role: { include: { permissions: { where: { deletedAt: null, path, method } } } }, shop: true }
        })
        if (
          shopMember?.role.permissions.length! > 0 &&
          !shopMember?.shop.deletedAt &&
          shopMember?.shop.status !== 'BANNED'
        ) {
          ;(request as any).user = (request as any).tmp
          ;(request as any).shopId = shopId
          return true
        }
      }
      throw err
    }
  }
}
