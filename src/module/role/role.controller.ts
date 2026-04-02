import EnableGuards from '@common/decorator/enable-guards.decorator'
import customResponse from '@common/utils/custom-response'
import { CreateRoleDto, UpdateRoleDto } from '@module/role/role.dto'
import { RoleService } from '@module/role/role.service'
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put } from '@nestjs/common'

@Controller('role')
@EnableGuards(['AccessToken'])
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Post()
  async create(@Body() body: CreateRoleDto) {
    const data = await this.roleService.create(body)
    return customResponse(data)
  }

  @Get(':id')
  async getById(@Param('id', ParseIntPipe) id: number) {
    const data = await this.roleService.getById(id)
    return customResponse(data)
  }

  @Get()
  async getAll() {
    const data = await this.roleService.getAll()
    return customResponse(data)
  }

  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number) {
    const data = await this.roleService.delete(id)
    return customResponse(data)
  }

  @Put(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() body: UpdateRoleDto) {
    const data = await this.roleService.update(id, body)
    return customResponse(data)
  }
}
