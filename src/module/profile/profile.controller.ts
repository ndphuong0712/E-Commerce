import { ProfileService } from '@module/profile/profile.service'
import EnableGuards from '@common/decorator/enable-guards.decorator'
import User from '@common/decorator/user.decorator'
import { AccessTokenPayload } from '@common/type/token.type'
import customResponse from '@common/utils/custom-response'
import { ChangeMyPasswordDto, UpdateMyProfileDto } from '@module/profile/profile.dto'
import { Body, Controller, Get, Put } from '@nestjs/common'

@Controller('me')
@EnableGuards(['AccessToken'])
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  async getMyProfile(@User() user: AccessTokenPayload) {
    const data = await this.profileService.getMyProfile(user.userId)
    return customResponse(data)
  }

  @Put()
  async updateMyProfile(@User() user: AccessTokenPayload, @Body() body: UpdateMyProfileDto) {
    const data = await this.profileService.updateMyProfile(user.userId, body)
    return customResponse(data)
  }

  @Put('password')
  async changeMyPassword(@User() user: AccessTokenPayload, @Body() body: ChangeMyPasswordDto) {
    const data = await this.profileService.changeMyPassword(user.userId, body)
    return customResponse(data)
  }
}
