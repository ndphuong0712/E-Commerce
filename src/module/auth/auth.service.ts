// import { User } from './../user/user.type'
import { Env } from '@common/config/env.config'
import generateOtp from '@common/utils/generate-otp'
import {
  ForgotPasswordBody,
  GoogleCallbackQuery,
  RegisterBody,
  SendOtpBody,
  LoginInput,
  RefreshTokenInput,
  Verify2FAInput,
  Login2FAInput,
  Disable2FAInput,
  VerificationCode
} from '@module/auth/auth.type'

import { VerificationCodeRepository } from '@module/auth/verification-code.repository'
import { UserService } from '@module/user/user.service'
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
  UnprocessableEntityException
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { TwoFactorAuthenticationService } from '@module/auth/2fa.service'

import { EmailService } from '@shared/service/email.service'
import { PasswordService } from '@shared/service/password.service'
import { PrismaService } from '@shared/service/prisma.service'
import { TokenService } from '@shared/service/token.service'
import { OAuth2Client } from 'google-auth-library'
import { google } from 'googleapis'
import { DeviceRepository } from '@module/auth/device.repository'
import { RefreshTokenRepository } from '@module/auth/refresh-token.repository'
import { User } from '@module/user/user.type'
import { DuplicateError } from '@common/error/duplicate.error'

@Injectable()
export class AuthService {
  private oauth2Client: OAuth2Client

  constructor(
    private readonly verificationCodeRepository: VerificationCodeRepository,
    private readonly deviceRepository: DeviceRepository,
    private readonly refreshTokenRepository: RefreshTokenRepository,
    private readonly passwordService: PasswordService,
    private readonly emailService: EmailService,
    private readonly tokenService: TokenService,
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService<Env>,
    private readonly twoFactorAuthenticationService: TwoFactorAuthenticationService,

    private readonly userService: UserService
  ) {
    this.oauth2Client = new google.auth.OAuth2(
      configService.get('GOOGLE_CLIENT_ID'),
      configService.get('GOOGLE_CLIENT_SECRET'),
      configService.get('GOOGLE_REDIRECT_URI')
    )
  }

  async sendOtp(body: SendOtpBody) {
    const user = await this.userService.findUserByEmail(body.email)
    if (body.type === 'VERIFY_EMAIL' && user) {
      throw new UnprocessableEntityException({ error: { email: 'Email already exists' } })
    }
    if (body.type === 'FORGOT_PASSWORD' && !user) {
      throw new UnprocessableEntityException({ error: { email: 'Email not found' } })
    }
    const code = generateOtp()
    await this.verificationCodeRepository.create({ ...body, code })
    console.log('Mã OTP:', code)
    await this.emailService.sendOtp(body.email, code)
    return { message: 'Send Otp successfully' }
  }

  async register(body: RegisterBody) {
    const verificationCode = await this.getVerificationCodeOrThrow({
      email: body.email,
      type: 'VERIFY_EMAIL',
      code: body.code
    })
    const hash = this.passwordService.hash(body.password)
    body.password = hash

    const data = await this.prismaService.$transaction(async (tx) => {
      try {
        const user = await this.userService.create(body, tx)
        await this.verificationCodeRepository.delete(verificationCode.id, tx)
        return user
      } catch (err) {
        if (err instanceof DuplicateError)
          throw new UnprocessableEntityException({ error: { email: 'Email already exists' } })
        throw err
      }
    })
    return data
  }

  async login(input: LoginInput) {
    const user = await this.userService.findUserByEmail(input.email)
    if (user === null || !this.passwordService.compare(input.password, user.password)) {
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
      this.tokenService.generateAccessToken({ userId: user.id, roleId: user.roleId }),
      this.tokenService.generateRefreshToken({ userId: user.id })
    ])
    const refreshTokenPayload = this.tokenService.decodeRefreshToken(refreshToken)
    // Check cookie (deviceId)
    // => Nếu deviceId tồn tại thì chỉ thêm refreshToken (cập nhật lại isActive, lastActiveAt của device)
    // => Nếu deviceId ko tồn tại thì làm như dưới
    // Gán cookie (deviceId) cho client
    await this.prismaService.$transaction(async (tx) => {
      const device = await this.deviceRepository.create(
        { userId: user.id, userAgent: input.userAgent, ip: input.ip },
        tx
      )
      await this.refreshTokenRepository.create(
        {
          token: refreshToken,
          deviceId: device.id,
          expiresAt: new Date(refreshTokenPayload.exp * 1000)
        },
        tx
      )
    })
    return { accessToken, refreshToken }
  }

  async refreshToken(input: RefreshTokenInput) {
    const [{ userId }, refreshTokenDb] = await Promise.all([
      this.tokenService.verifyRefreshToken(input.refreshToken),
      this.refreshTokenRepository.find(input.refreshToken)
    ])
    if (!refreshTokenDb || refreshTokenDb.revokedAt) {
      throw new UnauthorizedException({ error: 'Invalid refresh token' })
    }
    const user = await this.userService.getActiveUserOrThrow(userId)
    const [accessToken, refreshToken] = await Promise.all([
      this.tokenService.generateAccessToken({ roleId: user.roleId, userId }),
      this.tokenService.generateRefreshToken({ userId })
    ])
    const refreshTokenPayload = this.tokenService.decodeRefreshToken(refreshToken)
    await this.prismaService.$transaction(async (tx) => {
      const revokedRefreshToken = await this.refreshTokenRepository.revoke(input.refreshToken, tx)
      if (!revokedRefreshToken) {
        throw new UnauthorizedException({ error: 'Invalid refresh token' })
      }
      const device = await this.deviceRepository.update(refreshTokenDb.deviceId, { ip: input.ip }, tx)
      if (!device) throw new NotFoundException({ error: 'Device not found' })
      await this.refreshTokenRepository.create(
        {
          deviceId: refreshTokenDb.deviceId,
          token: refreshToken,
          expiresAt: new Date(refreshTokenPayload.exp * 1000)
        },
        tx
      )
    })
    return { accessToken, refreshToken }
  }

  async logout(refreshToken: string) {
    const refreshTokenDb = await this.refreshTokenRepository.find(refreshToken)
    if (!refreshTokenDb || refreshTokenDb.revokedAt) {
      throw new UnauthorizedException({ error: 'Invalid refresh token' })
    }
    await this.prismaService.$transaction(async (tx) => {
      await this.refreshTokenRepository.revokeAllByDeviceId(refreshTokenDb.deviceId, tx)
      const device = await this.deviceRepository.update(refreshTokenDb.deviceId, { isActive: false }, tx)
      if (!device) throw new NotFoundException({ error: 'Device not found' })
    })
    return { message: 'Logout successfully' }
  }

  async logoutAll(userId: number) {
    await this.prismaService.$transaction(async (tx) => {
      const devices = await this.deviceRepository.deactivateAllByUserId(userId, tx)
      const deviceIds = devices.map((device) => device.id)
      await this.refreshTokenRepository.revokeAllByDeviceIds(deviceIds, tx)
    })
    return { message: 'Logout all successfully' }
  }

  async forgotPassword(body: ForgotPasswordBody) {
    const verificationCode = await this.getVerificationCodeOrThrow({
      email: body.email,
      type: 'FORGOT_PASSWORD',
      code: body.code
    })
    const hash = this.passwordService.hash(body.newPassword)
    await this.prismaService.$transaction(async (tx) => {
      const user = await this.userService.updatePasswordByEmail({ email: body.email, password: hash }, tx)
      if (!user) {
        throw new UnprocessableEntityException({ error: { code: 'Email not found' } })
      }
      const deletedVerificationCode = await this.verificationCodeRepository.delete(verificationCode.id, tx)
      if (!deletedVerificationCode) {
        throw new UnprocessableEntityException({ error: { code: 'Invalid code' } })
      }
    })
    return { message: 'Update password successfully' }
  }

  getGoogleUri() {
    return this.oauth2Client.generateAuthUrl({
      prompt: 'consent',
      scope: ['openid', 'email', 'profile']
    })
  }

  async googleCallback(query: GoogleCallbackQuery, userAgent: string, ip: string) {
    if (query.error) {
      return this.configService.get('FRONTEND_REDIRECT_URL')
    }
    const { tokens } = await this.oauth2Client.getToken(query.code)
    this.oauth2Client.setCredentials(tokens)
    const oauth2 = google.oauth2({ version: 'v2', auth: this.oauth2Client })
    const { data } = await oauth2.userinfo.get()
    const { accessToken, refreshToken } = await this.prismaService.$transaction(async (tx) => {
      let user: User | null | Omit<User, 'password'> = await this.userService.findUserByEmail(data.email!, tx)
      if (!user) {
        try {
          user = await this.userService.create({ name: data.name!, email: data.email!, password: '' }, tx)
        } catch (err) {
          if (err instanceof DuplicateError) user = await this.userService.findUserByEmail(data.email!, tx)
          else throw err
        }
      }
      if (!user) {
        throw new UnauthorizedException({ error: 'Google login was canceled or is invalid. Please try again' })
      }
      if (user.status === 'BANNED') {
        throw new ForbiddenException({ error: 'User has been banned' })
      }
      const [accessToken, refreshToken] = await Promise.all([
        this.tokenService.generateAccessToken({ roleId: user.roleId, userId: user.id }),
        this.tokenService.generateRefreshToken({ userId: user.id })
      ])
      const refreshTokenPayload = this.tokenService.decodeRefreshToken(refreshToken)
      // Check cookie (deviceId)
      // => Nếu deviceId tồn tại thì chỉ thêm refreshToken (cập nhật lại isActive, lastActiveAt của device)
      // => Nếu deviceId ko tồn tại thì làm như dưới
      // Gán cookie (deviceId) cho client
      const device = await this.deviceRepository.create({ userId: user.id, userAgent, ip }, tx)
      await this.refreshTokenRepository.create(
        {
          token: refreshToken,
          deviceId: device.id,
          expiresAt: new Date(refreshTokenPayload.exp * 1000)
        },
        tx
      )
      return { accessToken, refreshToken }
    })
    return `${this.configService.get('FRONTEND_REDIRECT_URL')}?accessToken=${accessToken}&refreshToken=${refreshToken}`
  }

  async enable2FA(userId: number) {
    const user = await this.userService.getActiveUserOrThrow(userId)
    if (user.totpSecret) {
      throw new BadRequestException({ error: '2FA is already enabled' })
    }
    const { totpSecret, totpUrl } = this.twoFactorAuthenticationService.generateTotpSecret(user.email)
    const token = await this.tokenService.generateSetup2FAToken({ userId: user.id, totpSecret })
    return { token, totpUrl }
  }

  async verify2FA(input: Verify2FAInput) {
    const payload = await this.tokenService.verifySetup2FAToken(input.token)
    if (payload.userId !== input.userId) {
      throw new ForbiddenException({ error: 'UserId mismatch between tokens' })
    }
    const user = await this.userService.getActiveUserOrThrow(input.userId)
    if (user.totpSecret) {
      throw new BadRequestException({ error: '2FA is already enabled' })
    }
    this.verifyTotpCodeOrThrow({ email: user.email, totpSecret: payload.totpSecret, totpCode: input.totpCode })
    await this.userService.updateTotpSecret(user.id, payload.totpSecret)
    return { message: '2FA has been enabled successfully' }
  }

  async login2FA(input: Login2FAInput) {
    const payload = await this.tokenService.verifyLogin2FAToken(input.token)
    const user = await this.userService.getActiveUserOrThrow(payload.userId)
    let verificationCode: VerificationCode
    if (!user.totpSecret) {
      throw new BadRequestException({ error: '2FA is not enabled' })
    }
    if (input.totpCode) {
      this.verifyTotpCodeOrThrow({ email: user.email, totpSecret: user.totpSecret, totpCode: input.totpCode })
    } else if (input.code) {
      verificationCode = await this.getVerificationCodeOrThrow({
        email: user.email,
        type: 'LOGIN_2FA',
        code: input.code
      })
    }
    const [accessToken, refreshToken] = await Promise.all([
      this.tokenService.generateAccessToken({ userId: user.id, roleId: user.roleId }),
      this.tokenService.generateRefreshToken({ userId: user.id })
    ])
    const refreshTokenPayload = this.tokenService.decodeRefreshToken(refreshToken)
    await this.prismaService.$transaction(async (tx) => {
      if (input.code) {
        const deletedVerificationCode = await this.verificationCodeRepository.delete(verificationCode.id, tx)
        if (!deletedVerificationCode) {
          throw new UnprocessableEntityException({ error: { code: 'Invalid code' } })
        }
      }
      // Check cookie (deviceId)
      // => Nếu deviceId tồn tại thì chỉ thêm refreshToken (cập nhật lại isActive, lastActiveAt của device)
      // => Nếu deviceId ko tồn tại thì làm như dưới
      // Gán cookie (deviceId) cho client
      const device = await this.deviceRepository.create(
        { userId: user.id, userAgent: input.userAgent, ip: input.ip },
        tx
      )
      await this.refreshTokenRepository.create(
        {
          token: refreshToken,
          deviceId: device.id,
          expiresAt: new Date(refreshTokenPayload.exp * 1000)
        },
        tx
      )
    })
    return { accessToken, refreshToken }
  }

  async disable2FA(body: Disable2FAInput) {
    const user = await this.userService.getActiveUserOrThrow(body.userId)
    let verificationCode: VerificationCode
    if (!user.totpSecret) {
      throw new BadRequestException({ error: '2FA is not enabled' })
    }
    if (body.totpCode) {
      this.verifyTotpCodeOrThrow({ email: user.email, totpSecret: user.totpSecret, totpCode: body.totpCode })
    } else if (body.code) {
      verificationCode = await this.getVerificationCodeOrThrow({
        email: user.email,
        type: 'DISABLE_2FA',
        code: body.code
      })
    }
    await this.prismaService.$transaction(async (tx) => {
      if (body.code) {
        const deletedVerificationCode = await this.verificationCodeRepository.delete(verificationCode.id, tx)
        if (!deletedVerificationCode) {
          throw new UnprocessableEntityException({ error: { code: 'Invalid code' } })
        }
      }
      await this.userService.updateTotpSecret(user.id, null, tx)
    })
    return { message: '2FA disabled successfully' }
  }

  private async getVerificationCodeOrThrow({ email, type, code }: Pick<VerificationCode, 'email' | 'type' | 'code'>) {
    const verificationCode = await this.verificationCodeRepository.find({ email, type, code })
    if (!verificationCode) {
      throw new UnprocessableEntityException({ error: { code: 'Invalid code' } })
    }
    if (verificationCode.expiresAt < new Date()) {
      throw new UnprocessableEntityException({ error: { code: 'Code has expired' } })
    }
    return verificationCode
  }

  private verifyTotpCodeOrThrow({
    email,
    totpSecret,
    totpCode
  }: {
    email: string
    totpSecret: string
    totpCode: string
  }) {
    const isValid = this.twoFactorAuthenticationService.verifyTotp({ email, totpSecret, totpCode })
    if (!isValid) {
      throw new UnprocessableEntityException({ error: { totpCode: 'Invalid totpCode' } })
    }
  }
}
