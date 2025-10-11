import { Module } from '@nestjs/common'
import { AuthService } from '@module/auth/auth.service'
import { AuthController } from '@module/auth/auth.controller'
import { UserModule } from '@module/user/user.module'
import { AuthRepository } from '@module/auth/auth.repository'

@Module({
  imports: [UserModule],
  controllers: [AuthController],
  providers: [AuthService, AuthRepository]
})
export class AuthModule {}
