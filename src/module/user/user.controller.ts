import { Controller } from '@nestjs/common'
import { UserService } from '@module/user/user.service'

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}
}
