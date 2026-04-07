import EnableGuards from '@common/decorator/enable-guards.decorator'
import ShopId from '@common/decorator/shop-id.decorator'
import User from '@common/decorator/user.decorator'
import { PaginationQueryDto } from '@common/dto/pagination.dto'
import customResponse from '@common/utils/custom-response'
import { AcceptInviteDto, InviteMemberDto, UpdateShopMemberDto } from '@module/shop-member/shop-member.dto'
import { ShopMemberService } from '@module/shop-member/shop-member.service'
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common'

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

  @Get('shop')
  @EnableGuards(['AccessToken'])
  async getAllShopByUserId(@User('userId') userId: number) {
    const data = await this.shopMemberService.getAllShopsByUserId(userId)
    return customResponse(data)
  }

  @Get('me')
  @EnableGuards(['AccessTokenShop'])
  async getMyShopMember(@User('userId') userId: number, @ShopId() shopId: number) {
    const data = await this.shopMemberService.getMyShopMember(shopId, userId)
    return customResponse(data)
  }

  @Get(':id')
  @EnableGuards(['AccessTokenShop'])
  async getById(@Param('id', ParseIntPipe) id: number, @ShopId() shopId: number) {
    const data = await this.shopMemberService.getById(id, shopId)
    return customResponse(data)
  }

  @Get()
  @EnableGuards(['AccessTokenShop'])
  async getList(@Query() query: PaginationQueryDto, @ShopId() shopId: number) {
    const { items, total } = await this.shopMemberService.getListByShopId(shopId, query)
    return customResponse(items, { total, ...query })
  }

  @Put(':id')
  @EnableGuards(['AccessTokenShop'])
  async update(@Param('id', ParseIntPipe) id: number, @ShopId() shopId: number, @Body() body: UpdateShopMemberDto) {
    const data = await this.shopMemberService.update(id, body.roleId, shopId)
    return customResponse(data)
  }

  @Delete(':id')
  @EnableGuards(['AccessTokenShop'])
  async delete(@Param('id', ParseIntPipe) id: number, @ShopId() shopId: number) {
    const data = await this.shopMemberService.delete(id, shopId)
    return customResponse(data)
  }
}
