import EnableGuards from '@common/decorator/enable-guards.decorator'
import customResponse from '@common/utils/custom-response'
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common'
import { CreateCategoryDto, UpdateCategoryDto, GetAllCategoriesQueryDto } from '@module/category/category.dto'
import { CategoryService } from '@module/category/category.service'

@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  @EnableGuards(['AccessToken'])
  async create(@Body() body: CreateCategoryDto) {
    const category = await this.categoryService.create(body)
    return customResponse(category)
  }

  @Put(':id')
  @EnableGuards(['AccessToken'])
  async update(@Param('id', ParseIntPipe) id: number, @Body() body: UpdateCategoryDto) {
    const category = await this.categoryService.update(id, body)
    return customResponse(category)
  }

  @Delete(':id')
  @EnableGuards(['AccessToken'])
  async delete(@Param('id', ParseIntPipe) id: number) {
    const category = await this.categoryService.delete(id)
    return customResponse(category)
  }

  @Get(':id')
  @EnableGuards(['AccessToken'])
  async getById(@Param('id', ParseIntPipe) id: number) {
    const category = await this.categoryService.findById(id)
    return customResponse(category)
  }

  @Get()
  async getAll(@Query() query: GetAllCategoriesQueryDto) {
    const categories = await this.categoryService.findAll(query)
    console.log(query)
    return customResponse(categories)
  }
}
