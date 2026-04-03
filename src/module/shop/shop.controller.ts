import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put } from '@nestjs/common'
import { ShopService } from '@module/shop/shop.service'
import { CreateShopDto, UpdateShopDto } from '@module/shop/shop.dto'
import ShopId from '@common/decorator/shop-id.decorator'
import customResponse from '@common/utils/custom-response'
import EnableGuards from '@common/decorator/enable-guards.decorator'
import User from '@common/decorator/user.decorator'

@Controller('shop')
export class ShopController {
  constructor(private readonly shopService: ShopService) {}

  @Post()
  @EnableGuards(['AccessToken'])
  async create(@User('userId') userId: number, @Body() body: CreateShopDto) {
    const data = await this.shopService.create(userId, body)
    return customResponse(data)
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const data = await this.shopService.findById(id)
    return customResponse(data)
  }

  @Put()
  @EnableGuards(['AccessTokenShop'])
  async update(@ShopId() shopId: string, @Body() body: UpdateShopDto) {
    const data = await this.shopService.update(Number(shopId), body)
    return customResponse(data)
  }

  @Delete()
  @EnableGuards(['AccessTokenShop'])
  async remove(@ShopId() shopId: string) {
    const data = await this.shopService.delete(Number(shopId))
    return customResponse(data)
  }
}
