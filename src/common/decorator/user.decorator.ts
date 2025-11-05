import { AccessTokenPayloadType } from '@common/type/token.type'
import { createParamDecorator } from '@nestjs/common'

const User = createParamDecorator((field: keyof AccessTokenPayloadType | undefined, ctx) => {
  const request = ctx.switchToHttp().getRequest()
  return field ? request.user?.[field] : request.user
})

export default User
