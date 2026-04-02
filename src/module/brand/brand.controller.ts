import EnableGuards from '@common/decorator/enable-guards.decorator'
import customResponse from '@common/utils/custom-response'
import { CreateBrandDto, GetBrandListDto, UpdateBrandDto } from './brand.dto'
import { BrandService } from './brand.service'
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common'

@Controller('brand')
export class BrandController {
  constructor(private readonly brandService: BrandService) {}

  @Post()
  @EnableGuards(['AccessToken'])
  async create(@Body() body: CreateBrandDto) {
    const brand = await this.brandService.create(body)
    return customResponse(brand)
  }

  @Put(':id')
  @EnableGuards(['AccessToken'])
  async update(@Param('id', ParseIntPipe) id: number, @Body() body: UpdateBrandDto) {
    const brand = await this.brandService.update(id, body)
    return customResponse(brand)
  }

  @Delete(':id')
  @EnableGuards(['AccessToken'])
  async delete(@Param('id', ParseIntPipe) id: number) {
    const brand = await this.brandService.delete(id)
    return customResponse(brand)
  }

  @Get()
  async getList(@Query() query: GetBrandListDto) {
    const { items, total } = await this.brandService.findList(query)
    return customResponse(items, { total, page: query.page, limit: query.limit })
  }
}
