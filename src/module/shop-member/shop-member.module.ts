import { Module } from '@nestjs/common'
import { ShopMemberService } from '@module/shop-member/shop-member.service'
import { ShopMemberRepository } from '@module/shop-member/shop-member.repository'
import { UserModule } from '@module/user/user.module'
import { ShopMemberController } from '@module/shop-member/shop-member.controller'

@Module({
  imports: [UserModule],
  controllers: [ShopMemberController],
  providers: [ShopMemberService, ShopMemberRepository],
  exports: [ShopMemberService]
})
export class ShopMemberModule {}
