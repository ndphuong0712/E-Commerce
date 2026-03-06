import { Module } from '@nestjs/common'
import { AuthService } from '@module/auth/auth.service'
import { AuthController } from '@module/auth/auth.controller'
import { UserModule } from '@module/user/user.module'
import { VerificationCodeRepository } from '@module/auth/verification-code.repository'
import { DeviceRepository } from '@module/auth/device.repository'
import { RefreshTokenRepository } from '@module/auth/refresh-token.repository'
import { TwoFactorAuthenticationService } from '@module/auth/2fa.service'

@Module({
  imports: [UserModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    TwoFactorAuthenticationService,
    VerificationCodeRepository,
    DeviceRepository,
    RefreshTokenRepository
  ]
})
export class AuthModule {}
