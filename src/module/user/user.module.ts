import { forwardRef, Module } from '@nestjs/common'
import { UserService } from '@module/user/user.service'
import { UserController } from '@module/user/user.controller'
import { UserRepository } from '@module/user/user.repository'

@Module({
  controllers: [UserController],
  providers: [UserService, UserRepository],
  exports: [UserService]
})
export class UserModule {}
