import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common'
import { ShopService } from '@module/shop/shop.service'
import { CreateShopDto, UpdateShopDto, UpdateShopForAdminDto } from '@module/shop/shop.dto'
import ShopId from '@common/decorator/shop-id.decorator'
import customResponse from '@common/utils/custom-response'
import EnableGuards from '@common/decorator/enable-guards.decorator'
import User from '@common/decorator/user.decorator'
import { PaginationQueryDto } from '@common/dto/pagination.dto'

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
  async getById(@Param('id', ParseIntPipe) id: number) {
    const data = await this.shopService.getById(id)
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
  async delete(@ShopId() shopId: string) {
    const data = await this.shopService.delete(Number(shopId))
    return customResponse(data)
  }

  @Get()
  @EnableGuards(['AccessToken'])
  async getListForAdmin(@Query() query: PaginationQueryDto) {
    const { items, total } = await this.shopService.findList(query)
    return customResponse(items, { total, ...query })
  }

  @Put(':id')
  @EnableGuards(['AccessToken'])
  async updateByAdmin(@Param('id', ParseIntPipe) id: number, @Body() body: UpdateShopForAdminDto) {
    const data = await this.shopService.updateByAdmin(id, body)
    return customResponse(data)
  }

  @Delete(':id')
  @EnableGuards(['AccessToken'])
  async deleteByAdmin(@Param('id', ParseIntPipe) id: number) {
    const data = await this.shopService.delete(id)
    return customResponse(data)
  }
}
