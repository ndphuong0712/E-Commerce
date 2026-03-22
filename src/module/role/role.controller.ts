import EnableGuards from '@common/decorator/enable-guards.decorator'
import User from '@common/decorator/user.decorator'
import { PaginationQueryDto } from '@common/dto/pagination.dto'
import { AccessTokenPayload } from '@common/type/token.type'
import customResponse from '@common/utils/custom-response'
import { CreateRoleDto, UpdateRoleDto } from '@module/role/role.dto'
import { RoleService } from '@module/role/role.service'
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common'

@Controller('role')
@EnableGuards(['BearerToken'])
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Post()
  async create(@Body() body: CreateRoleDto, @User() user: AccessTokenPayload) {
    const data = await this.roleService.create(body, user.userId)
    return customResponse(data)
  }

  @Get(':id')
  async getById(@Param('id', ParseIntPipe) id: number) {
    const data = await this.roleService.getById(id)
    return customResponse(data)
  }

  @Get()
  async getList(@Query() query: PaginationQueryDto) {
    const { items, total } = await this.roleService.findList(query)
    return customResponse(items, { ...query, total })
  }

  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number, @User() user: AccessTokenPayload) {
    const data = await this.roleService.delete(id, user.userId)
    return customResponse(data)
  }

  @Put(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() body: UpdateRoleDto, @User() user: AccessTokenPayload) {
    const data = await this.roleService.update(id, body, user.userId)
    return customResponse(data)
  }
}
