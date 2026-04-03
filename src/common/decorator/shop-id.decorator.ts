import { ERROR } from '@common/constant/error.constant'
import { createParamDecorator } from '@nestjs/common'
import { Request } from 'express'

const ShopId = createParamDecorator((data, ctx) => {
  const request = ctx.switchToHttp().getRequest<Request>()
  const shopIdHeader = request.headers['x-shop-id']
  const shopId = Number(shopIdHeader)
  if (shopId <= 0 || isNaN(shopId)) {
    throw ERROR.INVALID_SHOP_ID()
  }
  return shopId
})

export default ShopId
