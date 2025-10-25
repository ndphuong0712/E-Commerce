import { validateEnv } from '@common/config/env.config'
import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { SharedModule } from '@shared/shared.module'
import { AppController } from 'src/app.controller'
import { AppService } from 'src/app.service'
import { AuthModule } from '@module/auth/auth.module'
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core'
import { ZodSerializerInterceptor, ZodValidationPipe } from 'nestjs-zod'
import { ZodValidationFilter } from '@common/exception-filter/zod-validation.filter'
import { UserModule } from '@module/user/user.module'
import { ResponseInterceptor } from '@common/interceptor/response.interceptor'
import { AllExceptionsFilter } from '@common/exception-filter/all-exceptions.filter'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv
    }),
    SharedModule,
    AuthModule,
    UserModule
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_PIPE, useClass: ZodValidationPipe },
    { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor },
    { provide: APP_INTERCEPTOR, useClass: ZodSerializerInterceptor },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_FILTER, useClass: ZodValidationFilter }
  ]
})
export class AppModule {}
