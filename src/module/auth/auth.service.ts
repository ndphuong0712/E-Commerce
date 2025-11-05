import { EnvType } from '@common/config/env.config'
import generateOtp from '@common/utils/generate-otp'
import {
  Disable2FABodyType,
  ForgotPasswordBodyType,
  GoogleCallbackQueryType,
  Login2FABodyType,
  LoginBodyType,
  RefreshTokenBodyType,
  RegisterBodyType,
  SendOtpBodyType,
  Verify2FABodyType
} from '@module/auth/auth.dto'
import { AuthRepository } from '@module/auth/auth.repository'
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
  UnprocessableEntityException
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { TwoFactorAuthenticationService } from '@shared/service/2fa.service'
import { EmailService } from '@shared/service/email.service'
import { PasswordService } from '@shared/service/password.service'
import { PrismaService } from '@shared/service/prisma.service'
import { TokenService } from '@shared/service/token.service'
import { OAuth2Client } from 'google-auth-library'
import { google } from 'googleapis'
import { User } from 'prisma/generated/prisma'

@Injectable()
export class AuthService {
  private oauth2Client: OAuth2Client

  constructor(
    private readonly authRepository: AuthRepository,
    private readonly passwordService: PasswordService,
    private readonly emailService: EmailService,
    private readonly tokenService: TokenService,
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService<EnvType>,
    private readonly twoFactorAuthenticationService: TwoFactorAuthenticationService
  ) {
    this.oauth2Client = new google.auth.OAuth2(
      configService.get('GOOGLE_CLIENT_ID'),
      configService.get('GOOGLE_CLIENT_SECRET'),
      configService.get('GOOGLE_REDIRECT_URI')
    )
  }

  async sendOtp(body: SendOtpBodyType) {
    const user = await this.authRepository.findUserByEmail(body.email)
    if (body.type === 'VERIFY_EMAIL' && user) {
      throw new UnprocessableEntityException({ error: { email: 'Email already exists' } })
    }
    if (body.type === 'FORGOT_PASSWORD' && user === null) {
      throw new UnprocessableEntityException({ error: { email: 'Email not found' } })
    }
    const code = generateOtp()
    await this.authRepository.createVerificationCode({ ...body, code })
    console.log('Mã OTP:', code)
    await this.emailService.sendOtp(body.email, code)
    return { message: 'Send Otp successfully' }
  }

  async register(body: RegisterBodyType) {
    const verificationCode = await this.authRepository.findVerificationCode({
      email: body.email,
      type: 'VERIFY_EMAIL',
      code: body.code
    })
    if (!verificationCode) {
      throw new UnprocessableEntityException({ error: { code: 'Invalid code' } })
    }
    if (verificationCode.expiresAt < new Date()) {
      throw new UnprocessableEntityException({ error: { code: 'Code has expired' } })
    }
    const hash = this.passwordService.hash(body.password)
    body.password = hash

    const [user] = await Promise.all([
      this.authRepository.createUser(body),
      this.authRepository.deleteVerificationCode(verificationCode.id)
    ])
    if (user === null) {
      throw new UnprocessableEntityException({ error: { email: 'Email already exists' } })
    }
    return user
  }

  async login(body: LoginBodyType & { userAgent: string; ip: string }) {
    const user = await this.authRepository.findUserByEmail(body.email)
    if (user === null || !this.passwordService.compare(body.password, user.password)) {
      throw new UnauthorizedException({ error: 'Invalid email or password' })
    }
    if (user.status === 'BANNED') {
      throw new ForbiddenException({ error: 'User has been banned' })
    }
    if (user.totpSecret) {
      const token = await this.tokenService.generateLogin2FAToken({ userId: user.id })
      return { message: '2FA required', token }
    }
    const [accessToken, refreshToken] = await Promise.all([
      this.tokenService.generateAccessToken({ userId: user.id, role: user.role }),
      this.tokenService.generateRefreshToken({ userId: user.id })
    ])
    const refreshTokenPayload = this.tokenService.decodeRefreshToken(refreshToken)
    await this.authRepository.createDeviceAndRefreshToken({
      device: { userId: user.id, userAgent: body.userAgent, ip: body.ip },
      refreshToken: { token: refreshToken, expiresAt: new Date(refreshTokenPayload.exp * 1000) }
    })
    return { accessToken, refreshToken }
  }

  async refreshToken(body: RefreshTokenBodyType & { userAgent: string; ip: string }) {
    const [{ userId }, refreshTokenDb] = await Promise.all([
      this.tokenService.verifyRefreshToken(body.refreshToken),
      this.authRepository.findRefreshToken(body.refreshToken)
    ])
    if (refreshTokenDb === null) {
      throw new UnauthorizedException({ error: 'Invalid refresh token' })
    }
    const user = await this.authRepository.findUserById(userId)
    if (user === null) {
      throw new UnauthorizedException({ error: 'User not found' })
    }
    if (user.status === 'BANNED') {
      throw new ForbiddenException({ error: 'User has been banned' })
    }
    const [accessToken, refreshToken] = await Promise.all([
      this.tokenService.generateAccessToken({ role: user.role, userId }),
      this.tokenService.generateRefreshToken({ userId })
    ])
    const refreshTokenPayload = this.tokenService.decodeRefreshToken(refreshToken)
    await this.prismaService.$transaction(async (tx) => {
      await Promise.all([
        this.authRepository.updateDevice(refreshTokenDb.deviceId, { ip: body.ip, userAgent: body.userAgent }, tx),
        this.authRepository.updateRefreshToken(refreshTokenDb.id, {
          token: refreshToken,
          expiresAt: new Date(refreshTokenPayload.exp * 1000)
        })
      ])
    })
    return { accessToken, refreshToken }
  }

  async logout(refreshToken: string) {
    await this.tokenService.verifyRefreshToken(refreshToken)
    await this.prismaService.$transaction(async (tx) => {
      const refreshTokenDb = await this.authRepository.deleteRefreshToken(refreshToken, tx)
      if (refreshTokenDb === null) {
        throw new UnauthorizedException({ error: 'Invalid refresh token' })
      }
      await this.authRepository.updateDevice(refreshTokenDb.deviceId, { isActive: false }, tx)
    })
    return { message: 'Logout successfully' }
  }

  async logoutAll(refreshToken: string) {
    const [{ userId }, refreshTokenDb] = await Promise.all([
      this.tokenService.verifyRefreshToken(refreshToken),
      this.authRepository.findRefreshToken(refreshToken)
    ])
    if (refreshTokenDb === null) {
      throw new UnauthorizedException({ error: 'Invalid refresh token' })
    }
    await this.prismaService.$transaction(async (tx) => {
      const devices = await this.authRepository.deactivateAllDevicesByUserId(userId, tx)
      const deviceIds = devices.map((device) => device.id)
      await this.authRepository.deleteRefreshTokensByDeviceIds(deviceIds, tx)
    })
    return { message: 'Logout all successfully' }
  }

  async forgotPassword(body: ForgotPasswordBodyType) {
    const verificationCode = await this.authRepository.findVerificationCode({ ...body, type: 'FORGOT_PASSWORD' })
    if (!verificationCode) {
      throw new UnprocessableEntityException({ error: { code: 'Invalid code' } })
    }
    if (verificationCode.expiresAt < new Date()) {
      throw new UnprocessableEntityException({ error: { code: 'Code has expired' } })
    }
    const hash = this.passwordService.hash(body.newPassword)
    await Promise.all([
      this.authRepository.updatePassword(body.email, hash),
      this.authRepository.deleteVerificationCode(verificationCode.id)
    ])
    return { message: 'Update password successfully' }
  }

  getGoogleUri() {
    return this.oauth2Client.generateAuthUrl({
      prompt: 'consent',
      scope: ['openid', 'email', 'profile']
    })
  }

  async googleCallback(query: GoogleCallbackQueryType, userAgent: string, ip: string) {
    if (query.error) {
      return this.configService.get('FRONTEND_REDIRECT_URL')
    }
    const { tokens } = await this.oauth2Client.getToken(query.code)
    this.oauth2Client.setCredentials(tokens)
    const oauth2 = google.oauth2({ version: 'v2', auth: this.oauth2Client })
    const { data } = await oauth2.userinfo.get()
    let user: User | null | Omit<User, 'password'> = await this.authRepository.findUserByEmail(data.email!)
    if (user === null) {
      user = await this.authRepository.createUser({ name: data.name!, email: data.email!, password: '' })
      if (user === null) {
        user = await this.authRepository.findUserByEmail(data.email!)
      }
    }
    if (user === null) {
      throw new UnauthorizedException({ error: 'Google login was canceled or is invalid. Please try again' })
    }
    if (user.status === 'BANNED') {
      throw new ForbiddenException({ error: 'User has been banned' })
    }

    const [accessToken, refreshToken] = await Promise.all([
      this.tokenService.generateAccessToken({ role: user.role, userId: user.id }),
      this.tokenService.generateRefreshToken({ userId: user.id })
    ])
    const refreshTokenPayload = this.tokenService.decodeRefreshToken(refreshToken)
    await this.authRepository.createDeviceAndRefreshToken({
      device: { userAgent, ip, userId: user.id },
      refreshToken: { token: refreshToken, expiresAt: new Date(refreshTokenPayload.exp * 1000) }
    })
    return `${this.configService.get('FRONTEND_REDIRECT_URL')}?accessToken=${accessToken}&refreshToken=${refreshToken}`
  }

  async enable2FA(userId: number) {
    const user = await this.authRepository.findUserById(userId)
    if (user === null) {
      throw new UnauthorizedException({ error: 'User not found' })
    }
    if (user.status === 'BANNED') {
      throw new ForbiddenException({ error: 'User has been banned' })
    }
    if (user.totpSecret) {
      throw new BadRequestException({ error: '2FA is already enabled' })
    }
    const { totpSecret, totpUrl } = this.twoFactorAuthenticationService.generateTotpSecret(user.email)
    const token = await this.tokenService.generateSetup2FAToken({ userId: user.id, totpSecret })
    return { token, totpUrl }
  }

  async verify2FA(body: Verify2FABodyType & { userId: number }) {
    const payload = await this.tokenService.verifySetup2FAToken(body.token)
    if (payload.userId !== body.userId) {
      throw new ForbiddenException({ error: 'UserId mismatch between tokens' })
    }
    const user = await this.authRepository.findUserById(body.userId)
    if (user === null) {
      throw new UnauthorizedException({ error: 'User not found' })
    }
    if (user.status === 'BANNED') {
      throw new ForbiddenException({ error: 'User has been banned' })
    }
    if (user.totpSecret) {
      throw new BadRequestException({ error: '2FA is already enabled' })
    }
    console.log('>>>>>>>>>', payload.totpSecret)
    const isValid = this.twoFactorAuthenticationService.verifyTotp({
      email: user.email,
      totpSecret: payload.totpSecret,
      totpCode: body.totpCode
    })
    if (!isValid) {
      throw new UnprocessableEntityException({ error: { totpCode: 'Invalid totpCode' } })
    }
    await this.authRepository.updateTotpSecret(user.id, payload.totpSecret)
    return { message: '2FA has been enabled successfully' }
  }

  async login2FA(body: Login2FABodyType & { userAgent: string; ip: string }) {
    const payload = await this.tokenService.verifyLogin2FAToken(body.token)
    const user = await this.authRepository.findUserById(payload.userId)
    if (user === null) {
      throw new UnauthorizedException({ error: 'User not found' })
    }
    if (user.status === 'BANNED') {
      throw new ForbiddenException({ error: 'User has been banned' })
    }
    if (!user.totpSecret) {
      throw new BadRequestException({ error: '2FA is not enabled' })
    }
    if (body.totpCode) {
      const isValid = this.twoFactorAuthenticationService.verifyTotp({
        email: user.email,
        totpSecret: user.totpSecret,
        totpCode: body.totpCode
      })
      if (!isValid) {
        throw new UnprocessableEntityException({ error: { totpCode: 'Invalid totpCode' } })
      }
    } else if (body.code) {
      const verificationCode = await this.authRepository.findVerificationCode({
        email: user.email,
        code: body.code,
        type: 'LOGIN_2FA'
      })
      if (!verificationCode) {
        throw new UnprocessableEntityException({ error: { code: 'Invalid code' } })
      }
      if (verificationCode.expiresAt < new Date()) {
        throw new UnprocessableEntityException({ error: { code: 'Code has expired' } })
      }
      await this.authRepository.deleteVerificationCode(verificationCode.id)
    }
    const [accessToken, refreshToken] = await Promise.all([
      this.tokenService.generateAccessToken({ userId: user.id, role: user.role }),
      this.tokenService.generateRefreshToken({ userId: user.id })
    ])
    const refreshTokenPayload = this.tokenService.decodeRefreshToken(refreshToken)
    await this.authRepository.createDeviceAndRefreshToken({
      device: { ip: body.ip, userAgent: body.userAgent, userId: user.id },
      refreshToken: { token: refreshToken, expiresAt: new Date(refreshTokenPayload.exp * 1000) }
    })
    return { accessToken, refreshToken }
  }

  async disable2FA(body: Disable2FABodyType & { userId: number }) {
    const user = await this.authRepository.findUserById(body.userId)
    if (user === null) {
      throw new UnauthorizedException({ error: 'User not found' })
    }
    if (user.status === 'BANNED') {
      throw new ForbiddenException({ error: 'User has been banned' })
    }
    if (!user.totpSecret) {
      throw new BadRequestException({ error: '2FA is not enabled' })
    }
    if (body.totpCode) {
      const isValid = this.twoFactorAuthenticationService.verifyTotp({
        email: user.email,
        totpSecret: user.totpSecret,
        totpCode: body.totpCode
      })
      if (!isValid) {
        throw new UnprocessableEntityException({ error: { totpCode: 'Invalid totpCode' } })
      }
    } else if (body.code) {
      const verificationCode = await this.authRepository.findVerificationCode({
        email: user.email,
        type: 'DISABLE_2FA',
        code: body.code
      })
      if (!verificationCode) {
        throw new UnprocessableEntityException({ error: { code: 'Invalid code' } })
      }
      if (verificationCode.expiresAt < new Date()) {
        throw new UnprocessableEntityException({ error: { code: 'Code has expired' } })
      }
      await this.authRepository.deleteVerificationCode(verificationCode.id)
    }
    await this.authRepository.updateTotpSecret(user.id, null)
    return { message: '2FA disabled successfully' }
  }
}
