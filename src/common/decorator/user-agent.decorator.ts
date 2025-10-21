import { createParamDecorator } from '@nestjs/common'
import { Request } from 'express'

const UserAgent = createParamDecorator((data, ctx) => {
  const request = ctx.switchToHttp().getRequest<Request>()
  return request.headers['user-agent']
})

export default UserAgent
