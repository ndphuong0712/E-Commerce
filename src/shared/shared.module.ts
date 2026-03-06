import { Global, Module } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'
import { PasswordService } from './service/password.service'
import { EmailService } from '@shared/service/email.service'
import { TokenService } from '@shared/service/token.service'
import { JwtModule } from '@nestjs/jwt'

@Global()
@Module({
  imports: [JwtModule],
  providers: [PrismaService, PasswordService, EmailService, TokenService],
  exports: [PrismaService, PasswordService, EmailService, TokenService]
})
export class SharedModule {}
