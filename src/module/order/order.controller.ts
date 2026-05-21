import EnableGuards from '@common/decorator/enable-guards.decorator'
import User from '@common/decorator/user.decorator'
import customResponse from '@common/utils/custom-response'
import { CreateOrderDto, FindOrderListDto } from '@module/order/order.dto'
import { OrderService } from '@module/order/order.service'
import { Body, Controller, Get, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common'

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  @EnableGuards(['AccessToken'])
  async create(@User('userId') userId: number, @Body() data: CreateOrderDto) {
    const order = await this.orderService.create(userId, data)
    return customResponse(order)
  }

  @Get(':id')
  @EnableGuards(['AccessToken'])
  async findById(@Param('id', ParseIntPipe) id: number, @User('userId') userId: number) {
    const order = await this.orderService.findById(id, userId)
    return customResponse(order)
  }

  @Get()
  @EnableGuards(['AccessToken'])
  async findList(@User('userId') userId: number, @Query() query: FindOrderListDto) {
    const { data, total } = await this.orderService.findList(userId, query)
    return customResponse(data, { total, page: query.page, limit: query.limit })
  }

  @Put(':id/cancel')
  @EnableGuards(['AccessToken'])
  async cancel(@Param('id', ParseIntPipe) id: number, @User('userId') userId: number) {
    const order = await this.orderService.cancel(id, userId)
    return customResponse(order)
  }
}
