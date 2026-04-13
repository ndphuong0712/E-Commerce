import EnableGuards from '@common/decorator/enable-guards.decorator'
import ShopId from '@common/decorator/shop-id.decorator'
import User from '@common/decorator/user.decorator'
import { AccessTokenPayload } from '@common/type/token.type'
import customResponse from '@common/utils/custom-response'
import { CreateProductDto, FindProductListDto } from '@module/product/product.dto'
import { ProductService } from '@module/product/product.service'
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common'

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @EnableGuards(['AccessTokenShop'])
  @Post()
  async create(@User('userId') userId: number, @ShopId() shopId: number, @Body() body: CreateProductDto) {
    const data = await this.productService.create(userId, shopId, body)
    return customResponse(data)
  }

  @EnableGuards(['AccessTokenShop'])
  @Put(':id')
  async update(
    @User('userId') userId: number,
    @ShopId() shopId: number,
    @Param('id', ParseIntPipe) productId: number,
    @Body() body: CreateProductDto
  ) {
    const data = await this.productService.update(productId, userId, shopId, body)
    return customResponse(data)
  }

  @EnableGuards(['AccessTokenShop'])
  @Delete(':id')
  async delete(@User('userId') userId: number, @ShopId() shopId: number, @Param('id', ParseIntPipe) produtId: number) {
    const data = await this.productService.delete(produtId, userId, shopId)
    return customResponse(data)
  }

  @EnableGuards(['AccessTokenShop', 'None'], { condition: 'Or' })
  @Get(':id')
  async getById(
    @User('userId') userId: number | undefined,
    @ShopId() shopId: number | undefined,
    @Param('id', ParseIntPipe) productId: number
  ) {
    const role = userId && shopId ? 'shop' : userId ? 'admin' : 'user'
    const data = await this.productService.getById(productId, shopId, role)
    return customResponse(data)
  }

  @EnableGuards(['AccessTokenShop', 'None'], { condition: 'Or' })
  @Get()
  async getList(
    @User('userId') userId: number | undefined,
    @ShopId() shopId: number | undefined,
    @Query() query: FindProductListDto
  ) {
    const role = userId && shopId ? 'shop' : userId ? 'admin' : 'user'
    const { items, total } = await this.productService.getList(shopId, role, query)
    return customResponse(items, { page: query.page, limit: query.limit, total })
  }
}
