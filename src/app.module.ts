import { validateEnv } from '@common/config/env.config'
import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { SharedModule } from '@shared/shared.module'
import { AppController } from 'src/app.controller'
import { AppService } from 'src/app.service'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv
    }),
    SharedModule
  ],
  controllers: [AppController],
  providers: [AppService]
})
export class AppModule {}
