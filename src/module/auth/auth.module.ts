import { Module } from '@nestjs/common'
import { AuthService } from '@module/auth/auth.service'
import { AuthController } from '@module/auth/auth.controller'
import { AuthRepository } from '@module/auth/auth.repository'

@Module({
  controllers: [AuthController],
  providers: [AuthService, AuthRepository]
})
export class AuthModule {}
