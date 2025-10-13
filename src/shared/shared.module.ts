import { Global, Module } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'
import { PasswordService } from './service/password.service'

@Global()
@Module({
  providers: [PrismaService, PasswordService],
  exports: [PrismaService, PasswordService]
})
export class SharedModule {}
