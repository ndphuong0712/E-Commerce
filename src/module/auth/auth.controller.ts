import { Body, Controller, Get, Ip, Post, Query, Redirect } from '@nestjs/common'
import { AuthService } from '@module/auth/auth.service'
import {
  Disable2FABodyDto,
  ForgotPasswordBodyDto,
  Login2FABodyDto,
  LoginBodyDto,
  LogoutAllBodyDto,
  LogoutBodyDto,
  RefreshTokenBodyDto,
  RegisterBodyDto,
  SendOtpBodyDto,
  Verify2FABodyDto
} from '@module/auth/auth.dto'
import customResponse from '@common/utils/custom-response'
import UserAgent from '@common/decorator/user-agent.decorator'
import EnableGuards from '@common/decorator/enable-guards.decorator'
import User from '@common/decorator/user.decorator'
import { GoogleCallbackQuery } from '@module/auth/auth.type'
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('send-otp')
  async sendOTP(@Body() body: SendOtpBodyDto) {
    const data = await this.authService.sendOtp(body)
    return customResponse(data)
  }

  @Post('register')
  async register(@Body() body: RegisterBodyDto) {
    const data = await this.authService.register(body)
    return customResponse(data)
  }

  @Post('login')
  async login(@Body() body: LoginBodyDto, @UserAgent() userAgent: string, @Ip() ip: string) {
    const data = await this.authService.login({ ...body, userAgent, ip })
    return customResponse(data)
  }

  @Post('refresh-token')
  async refreshToken(@Body() body: RefreshTokenBodyDto, @Ip() ip: string) {
    const data = await this.authService.refreshToken({ ...body, ip })
    return customResponse(data)
  }

  @Post('logout')
  async logout(@Body() body: LogoutBodyDto) {
    const data = await this.authService.logout(body.refreshToken)
    return customResponse(data)
  }

  @EnableGuards(['BearerToken'])
  @Post('logout-all')
  async logoutAll(@User('userId') userId: number) {
    const data = await this.authService.logoutAll(userId)
    return customResponse(data)
  }

  @Post('forgot-password')
  async forgotPassword(@Body() body: ForgotPasswordBodyDto) {
    const data = await this.authService.forgotPassword(body)
    return customResponse(data)
  }

  @Get('google')
  @Redirect()
  redirectToGoogle() {
    const url = this.authService.getGoogleUri()
    return { url }
  }

  @Get('google/callback')
  @Redirect()
  async googleCallback(@Query() query: GoogleCallbackQuery, @UserAgent() userAgent: string, @Ip() ip: string) {
    const url = await this.authService.googleCallback(query, userAgent, ip)
    return { url }
  }

  @EnableGuards(['BearerToken'])
  @Post('/2fa/enable')
  async enable2FA(@User('userId') userId: number) {
    const data = await this.authService.enable2FA(userId)
    return customResponse(data)
  }

  @EnableGuards(['BearerToken'])
  @Post('/2fa/verify')
  async verify2FA(@User('userId') userId: number, @Body() body: Verify2FABodyDto) {
    const data = await this.authService.verify2FA({ userId, ...body })
    return customResponse(data)
  }

  @Post('/login/2fa')
  async login2FA(@Body() body: Login2FABodyDto, @UserAgent() userAgent: string, @Ip() ip: string) {
    const data = await this.authService.login2FA({ ...body, userAgent, ip })
    return customResponse(data)
  }

  @EnableGuards(['BearerToken'])
  @Post('/2fa/disable')
  async disable2FA(@User('userId') userId: number, @Body() body: Disable2FABodyDto) {
    const data = await this.authService.disable2FA({ ...body, userId })
    return customResponse(data)
  }
}
