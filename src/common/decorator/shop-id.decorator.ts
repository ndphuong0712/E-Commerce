import { createParamDecorator } from '@nestjs/common'

const ShopId = createParamDecorator((data, ctx) => {
  const request = ctx.switchToHttp().getRequest()
  return request.shopId
})

export default ShopId
