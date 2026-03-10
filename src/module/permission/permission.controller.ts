import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Put, Query } from '@nestjs/common'
import { PermissionService } from './permission.service'
import { CreatePermissionDto, UpdatePermissionDto } from '@module/permission/permission.dto'
import EnableGuards from '@common/decorator/enable-guards.decorator'
import customResponse from '@common/utils/custom-response'
import { PaginationQueryDto } from '@common/dto/pagination.dto'

@Controller('permission')
@EnableGuards(['BearerToken'])
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  @Post()
  async create(@Body() body: CreatePermissionDto) {
    const data = await this.permissionService.create(body)
    return customResponse(data)
  }

  @Get(':id')
  async findById(@Param('id', ParseIntPipe) id: number) {
    const data = await this.permissionService.findById(id)
    return customResponse(data)
  }

  @Put(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() body: UpdatePermissionDto) {
    const data = await this.permissionService.update(id, body)
    return customResponse(data)
  }

  @Get()
  async findList(@Query() query: PaginationQueryDto) {
    const { items, total } = await this.permissionService.findList(query)
    return customResponse(items, { ...query, total })
  }

  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number) {
    const data = await this.permissionService.delete(id)
    return customResponse(data)
  }
}
