import generateOtp from '@common/utils/generate-otp'
import { SendOtpBodyType } from '@module/auth/auth.dto'
import { AuthRepository } from '@module/auth/auth.repository'
import { UserService } from '@module/user/user.service'
import { ConflictException, Injectable, UnprocessableEntityException } from '@nestjs/common'

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly authRepository: AuthRepository
  ) {}

  async sendOtp(body: SendOtpBodyType) {
    const user = await this.userService.findUserByEmail(body.email)
    if (user) throw new UnprocessableEntityException({ email: 'Email already exists' })
    const code = generateOtp()
    return this.authRepository.createVerificationCode({ ...body, code })
  }
}
