import { Body, Controller, Get, Ip, Post, Query, Redirect } from '@nestjs/common'
import { AuthService } from '@module/auth/auth.service'
import {
  ForgotPasswordBodyDto,
  GoogleCallbackQueryType,
  LoginBodyDto,
  LogoutAllBodyDto,
  LogoutBodyDto,
  RefreshTokenBodyDto,
  RegisterBodyDto,
  SendOtpBodyDto
} from '@module/auth/auth.dto'
import customResponse from '@common/utils/custom-response'
import UserAgent from '@common/decorator/user-agent.decorator'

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
  async refreshToken(@Body() body: RefreshTokenBodyDto, @UserAgent() userAgent: string, @Ip() ip: string) {
    const data = await this.authService.refreshToken({ ...body, userAgent, ip })
    return customResponse(data)
  }

  @Post('logout')
  async logout(@Body() body: LogoutBodyDto) {
    const data = await this.authService.logout(body.refreshToken)
    return customResponse(data)
  }

  @Post('logout-all')
  async logoutAll(@Body() body: LogoutAllBodyDto) {
    const data = await this.authService.logoutAll(body.refreshToken)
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
  async googleCallback(@Query() query: GoogleCallbackQueryType, @UserAgent() userAgent: string, @Ip() ip: string) {
    const url = await this.authService.googleCallback(query, userAgent, ip)
    return { url }
  }
}
