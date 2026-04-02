import { Controller, Get, Post, Body, Param, Delete, ParseIntPipe, Put } from '@nestjs/common'
import { PermissionService } from './permission.service'
import { CreatePermissionDto, UpdatePermissionDto } from '@module/permission/permission.dto'
import EnableGuards from '@common/decorator/enable-guards.decorator'
import customResponse from '@common/utils/custom-response'

@Controller('permission')
@EnableGuards(['AccessToken'])
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  @Post()
  async create(@Body() body: CreatePermissionDto) {
    const data = await this.permissionService.create(body)
    return customResponse(data)
  }

  @Get(':id')
  async getById(@Param('id', ParseIntPipe) id: number) {
    const data = await this.permissionService.getById(id)
    return customResponse(data)
  }

  @Put(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() body: UpdatePermissionDto) {
    const data = await this.permissionService.update(id, body)
    return customResponse(data)
  }

  @Get()
  async getAll() {
    const data = await this.permissionService.findAll()
    return customResponse(data)
  }

  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number) {
    const data = await this.permissionService.delete(id)
    return customResponse(data)
  }
}
