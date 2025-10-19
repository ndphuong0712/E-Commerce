import { Global, Module } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'
import { PasswordService } from './service/password.service'
import { EmailService } from '@shared/service/email.service'

@Global()
@Module({
  providers: [PrismaService, PasswordService, EmailService],
  exports: [PrismaService, PasswordService, EmailService]
})
export class SharedModule {}
