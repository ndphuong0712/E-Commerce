import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common'
import { UserService } from '@module/user/user.service'
import EnableGuards from '@common/decorator/enable-guards.decorator'
import customResponse from '@common/utils/custom-response'
import { CreateUserByAdminDto, GetUserListForAdminDto, UpdateUserByAdminDto } from '@module/user/user.dto'
import { AccessTokenPayload } from '@common/type/token.type'
import User from '@common/decorator/user.decorator'

@Controller('user')
@EnableGuards(['AccessToken'])
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get(':id')
  async getUserForAdmin(@Param('id', ParseIntPipe) id: number) {
    const data = await this.userService.getForAdmin(id)
    return customResponse(data)
  }

  @Get()
  async getUserListForAdmin(@Query() query: GetUserListForAdminDto) {
    const { items, total } = await this.userService.getListForAdmin(query)
    return customResponse(items, { limit: query.limit, page: query.page, total })
  }

  @Post()
  async create(@Body() body: CreateUserByAdminDto, @User() user: AccessTokenPayload) {
    const data = await this.userService.createByAdmin(body, user.userId)
    return customResponse(data)
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateUserByAdminDto,
    @User() user: AccessTokenPayload
  ) {
    const data = await this.userService.updateByAdmin(id, body, user.userId)
    return customResponse(data)
  }

  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number, @User() user: AccessTokenPayload) {
    const data = await this.userService.deleteByAdmin(id, user.userId)
    return customResponse(data)
  }
}
