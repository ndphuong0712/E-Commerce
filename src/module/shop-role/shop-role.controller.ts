import EnableGuards from '@common/decorator/enable-guards.decorator'
import customResponse from '@common/utils/custom-response'
import { ShopRoleService } from '@module/shop-role/shop-role.service'
import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common'

@Controller('shop-role')
export class ShopRoleController {
  constructor(private readonly shopRoleService: ShopRoleService) {}

  @Get(':id')
  @EnableGuards(['AccessToken'])
  async getById(@Param('id', ParseIntPipe) id: number) {
    const data = await this.shopRoleService.getById(id)
    return customResponse(data)
  }

  @Get()
  @EnableGuards(['AccessTokenShop'])
  async getAll() {
    const data = await this.shopRoleService.getAll()
    return customResponse(data)
  }
}
