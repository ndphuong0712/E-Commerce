import { Body, Controller, Post } from '@nestjs/common'
import { AuthService } from '@module/auth/auth.service'
import { SendOtpBodyDto, SendOtpResDto } from '@module/auth/auth.dto'
import customResponse from '@common/utils/custom-response'

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('send-otp')
  async sendOTP(@Body() body: SendOtpBodyDto) {
    const data = await this.authService.sendOtp(body)
    return customResponse(data)
  }
}
