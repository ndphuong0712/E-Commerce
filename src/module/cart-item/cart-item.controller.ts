import EnableGuards from '@common/decorator/enable-guards.decorator'
import User from '@common/decorator/user.decorator'
import customResponse from '@common/utils/custom-response'
import { CreateCartItemDto, DeleteManyCartItemDto, UpdateCartItemDto } from '@module/cart-item/cart-item.dto'
import { CartItemService } from '@module/cart-item/cart-item.service'
import { Body, Controller, Get, Param, ParseIntPipe, Post, Put } from '@nestjs/common'

@Controller('cart-item')
@EnableGuards(['AccessToken'])
export class CartItemController {
  constructor(private readonly cartItemService: CartItemService) {}

  @Post()
  async create(@User('userId') userId: number, @Body() data: CreateCartItemDto) {
    const cartItem = await this.cartItemService.create(userId, data)
    return customResponse(cartItem)
  }

  @Put(':id')
  async update(@Param('id', ParseIntPipe) id: number, @User('userId') userId: number, @Body() data: UpdateCartItemDto) {
    const cartItem = await this.cartItemService.update(id, userId, data)
    return customResponse(cartItem)
  }

  @Post('delete')
  async deleteMany(@User('userId') userId: number, @Body() data: DeleteManyCartItemDto) {
    const result = await this.cartItemService.deleteMany(userId, data.ids)
    return customResponse(result)
  }

  @Get()
  async findAll(@User('userId') userId: number) {
    const cartItems = await this.cartItemService.findAll(userId)
    return customResponse(cartItems)
  }
}
