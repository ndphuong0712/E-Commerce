import { Global, Module } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'
import { PasswordService } from './service/password.service'
import { EmailService } from '@shared/service/email.service'
import { TokenService } from '@shared/service/token.service'
import { JwtModule } from '@nestjs/jwt'
import { TwoFactorAuthenticationService } from '@shared/service/2fa.service'
import { DatabaseService } from '@shared/service/database.service'

@Global()
@Module({
  imports: [JwtModule],
  providers: [
    PrismaService,
    PasswordService,
    EmailService,
    TokenService,
    TwoFactorAuthenticationService,
    DatabaseService
  ],
  exports: [PrismaService, PasswordService, EmailService, TokenService, TwoFactorAuthenticationService, DatabaseService]
})
export class SharedModule {}
