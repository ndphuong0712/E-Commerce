import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Put, Query } from '@nestjs/common'
import { PermissionService } from './permission.service'
import { CreatePermissionDto, UpdatePermissionDto } from '@module/permission/permission.dto'
import EnableGuards from '@common/decorator/enable-guards.decorator'
import customResponse from '@common/utils/custom-response'
import User from '@common/decorator/user.decorator'
import { AccessTokenPayload } from '@common/type/token.type'

@Controller('permission')
@EnableGuards(['BearerToken'])
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  @Post()
  async create(@User() user: AccessTokenPayload, @Body() body: CreatePermissionDto) {
    const data = await this.permissionService.create(body, user.userId)
    return customResponse(data)
  }

  @Get(':id')
  async getById(@Param('id', ParseIntPipe) id: number) {
    const data = await this.permissionService.getById(id)
    return customResponse(data)
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @User() user: AccessTokenPayload,
    @Body() body: UpdatePermissionDto
  ) {
    const data = await this.permissionService.update(id, body, user.userId)
    return customResponse(data)
  }

  @Get()
  async getAll() {
    const data = await this.permissionService.findAll()
    return customResponse(data)
  }

  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number, @User() user: AccessTokenPayload) {
    const data = await this.permissionService.delete(id, user.userId)
    return customResponse(data)
  }
}
