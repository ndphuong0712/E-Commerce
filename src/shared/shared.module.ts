import { Global, Module } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'
import { PasswordService } from '@shared/service/password.service'
import { EmailService } from '@shared/service/email.service'
import { TokenService } from '@shared/service/token.service'
import { JwtModule } from '@nestjs/jwt'
import { DatabaseService } from '@shared/service/database.service'
import { S3Service } from '@shared/service/s3.service'

@Global()
@Module({
  imports: [JwtModule],
  providers: [PrismaService, PasswordService, EmailService, TokenService, DatabaseService, S3Service],
  exports: [PrismaService, PasswordService, EmailService, TokenService, DatabaseService, S3Service]
})
export class SharedModule {}
