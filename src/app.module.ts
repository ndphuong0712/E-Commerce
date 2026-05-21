import { validateEnv } from '@common/config/env.config'
import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { SharedModule } from '@shared/shared.module'
import { AppController } from 'src/app.controller'
import { AppService } from 'src/app.service'
import { AuthModule } from '@module/auth/auth.module'
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core'
import { ZodValidationPipe } from 'nestjs-zod'
import { ZodValidationFilter } from '@common/exception-filter/zod-validation.filter'
import { UserModule } from '@module/user/user.module'
import { ResponseInterceptor } from '@common/interceptor/response.interceptor'
import { AllExceptionsFilter } from '@common/exception-filter/all-exceptions.filter'
import { AppGuard } from '@common/guard/app.guard'
import { AccessTokenGuard } from '@common/guard/access-token.guard'
import { PermissionModule } from '@module/permission/permission.module'
import { RoleModule } from '@module/role/role.module'
import { ProfileModule } from '@module/profile/profile.module'
import { MediaModule } from '@module/media/media.module'
import { BrandModule } from '@module/brand/brand.module'
import { CategoryModule } from '@module/category/category.module'
import { ShopRoleModule } from '@module/shop-role/shop-role.module'
import { AccessTokenShopGuard } from '@common/guard/access-token-shop.guard'
import { ShopModule } from '@module/shop/shop.module'
import { ShopMemberModule } from '@module/shop-member/shop-member.module'
import { ProductModule } from './module/product/product.module';
import { CartItemModule } from '@module/cart-item/cart-item.module'
import { OrderModule } from '@module/order/order.module'
import { PaymentModule } from './module/payment/payment.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv
    }),
    SharedModule,
    AuthModule,
    UserModule,
    PermissionModule,
    RoleModule,
    ProfileModule,
    MediaModule,
    BrandModule,
    CategoryModule,
    ShopRoleModule,
    ShopModule,
    ShopMemberModule,
    ProductModule,
    CartItemModule,
    OrderModule,
    PaymentModule
  ],
  controllers: [AppController],
  providers: [
    AppService,
    AccessTokenGuard,
    AccessTokenShopGuard,
    { provide: APP_PIPE, useClass: ZodValidationPipe },
    { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_FILTER, useClass: ZodValidationFilter },
    { provide: APP_GUARD, useClass: AppGuard }
  ]
})
export class AppModule {}
