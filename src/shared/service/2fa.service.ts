import { EnvType } from '@common/config/env.config'
import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import * as OTPAuth from 'otpauth'

@Injectable()
export class TwoFactorAuthenticationService {
  constructor(private readonly configService: ConfigService<EnvType>) {}
  private createTotp(email: string, totpSecret?: string) {
    return new OTPAuth.TOTP({
      issuer: this.configService.get('APP_NAME'),
      label: email,
      algorithm: 'SHA1',
      digits: this.configService.get('TOTP_DIGITS'),
      period: this.configService.get('TOTP_PERIOD'),
      secret: totpSecret
    })
  }

  generateTotpSecret(email: string) {
    const totp = this.createTotp(email)
    const totpSecret = totp.secret.base32
    const totpUrl = totp.toString()
    return { totpSecret, totpUrl }
  }

  verifyTotp({ email, totpSecret, totpCode }: { email: string; totpSecret: string; totpCode: string }) {
    const totp = this.createTotp(email, totpSecret)
    const delta = totp.validate({ token: totpCode, window: 1 })
    return delta !== null
  }
}
