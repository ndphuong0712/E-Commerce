import { ERROR } from '@common/constant/error.constant'
import { PasswordService } from './../../shared/service/password.service'
import { ChangeMyPassword, UpdateMyProfile } from '@module/profile/profile.type'
import { UserService } from '@module/user/user.service'
import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common'

@Injectable()
export class ProfileService {
  constructor(
    private readonly userService: UserService,
    private readonly passwordService: PasswordService
  ) {}

  getMyProfile(id: number) {
    return this.userService.getActiveProfileOrThrow(id)
  }

  async updateMyProfile(id: number, input: UpdateMyProfile) {
    await this.userService.getActiveOrThrow(id)
    const profile = await this.userService.updateProfile(id, input)
    if (!profile) throw ERROR.USER_NOT_FOUND()
    return profile
  }

  async changeMyPassword(id: number, input: ChangeMyPassword) {
    const user = await this.userService.getActiveOrThrow(id)
    if (!this.passwordService.compare(input.password, user.password)) {
      throw ERROR.CURRENT_PASSWORD_INCORRECT()
    }
    const hash = this.passwordService.hash(input.newPassword)
    const updatedUser = await this.userService.updatePassword(id, hash)
    if (!updatedUser) throw ERROR.USER_NOT_FOUND()
    return { message: 'Change password successfully' }
  }
}
