import EnableGuards from '@common/decorator/enable-guards.decorator'
import ShopId from '@common/decorator/shop-id.decorator'
import User from '@common/decorator/user.decorator'
import customResponse from '@common/utils/custom-response'
import { AcceptInviteDto, InviteMemberDto } from '@module/shop-member/shop-member.dto'
import { ShopMemberService } from '@module/shop-member/shop-member.service'
import { Body, Controller, Post } from '@nestjs/common'

@Controller('shop-member')
export class ShopMemberController {
  constructor(private readonly shopMemberService: ShopMemberService) {}

  @Post('invite')
  @EnableGuards(['AccessTokenShop'])
  async inviteMember(@ShopId() shopId: number, @Body() body: InviteMemberDto) {
    const data = await this.shopMemberService.inviteMember(shopId, body)
    return customResponse(data)
  }

  @Post('accept')
  @EnableGuards(['AccessToken'])
  async acceptInvite(@User('userId') userId: number, @Body() body: AcceptInviteDto) {
    const data = await this.shopMemberService.acceptInvite(userId, body.token)
    return customResponse(data)
  }
}
