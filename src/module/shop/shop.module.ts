import { Module } from '@nestjs/common'
import { ShopService } from '@module/shop/shop.service'
import { ShopController } from '@module/shop/shop.controller'
import { ShopRepository } from '@module/shop/shop.repository'
import { ShopMemberModule } from '@module/shop-member/shop-member.module'
import { ShopRoleModule } from '@module/shop-role/shop-role.module'

@Module({
  imports: [ShopMemberModule, ShopRoleModule],
  controllers: [ShopController],
  providers: [ShopService, ShopRepository]
})
export class ShopModule {}
