import generateOtp from '@common/utils/generate-otp'
import { RegisterBodyType, SendOtpBodyType } from '@module/auth/auth.dto'
import { AuthRepository } from '@module/auth/auth.repository'
import { UserService } from '@module/user/user.service'
import { ConflictException, Injectable, UnprocessableEntityException } from '@nestjs/common'
import { PasswordService } from '@shared/service/password.service'

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly authRepository: AuthRepository,
    private readonly passwordService: PasswordService
  ) {}

  async sendOtp(body: SendOtpBodyType) {
    const user = await this.userService.findUserByEmail(body.email)
    if (user) throw new UnprocessableEntityException({ email: 'Email already exists' })
    const code = generateOtp()
    return this.authRepository.createVerificationCode({ ...body, code })
  }

  async register(body: RegisterBodyType) {
    const verificationCode = await this.authRepository.findVerificationCode({
      email: body.email,
      type: 'VERIFY_EMAIL',
      code: body.code
    })
    if (!verificationCode) {
      throw new UnprocessableEntityException({ code: 'Invalid code' })
    }
    if (verificationCode.expiresAt < new Date()) {
      throw new UnprocessableEntityException({ code: 'Code has expired' })
    }
    const hash = this.passwordService.hash(body.password)
    body.password = hash
    try {
      const [user] = await Promise.all([
        this.authRepository.createUser(body),
        this.authRepository.deleteVerificationCode(verificationCode.id)
      ])
      return user
    } catch (err) {
      if (err.code === 'P2002') {
        throw new UnprocessableEntityException({ email: 'Email already exists' })
      }
    }
  }
}
