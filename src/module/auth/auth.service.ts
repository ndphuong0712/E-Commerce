import { Env } from '@common/config/env.config'
import generateOtp from '@common/utils/generate-otp'
import {
  ForgotPassword,
  GoogleCallbackQuery,
  Register,
  SendOtp,
  Verify2FA,
  Login2FA,
  Disable2FA,
  VerificationCode,
  Login,
  RequestMeta
} from '@module/auth/auth.type'
import { VerificationCodeRepository } from '@module/auth/verification-code.repository'
import { UserService } from '@module/user/user.service'
import { Injectable } from '@nestjs/common'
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
import { ERROR } from '@common/constant/error.constant'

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

  async sendOtp(input: SendOtp) {
    const { email, type } = input
    const user = await this.userService.findByEmail(email)
    if (type === 'VERIFY_EMAIL' && user) {
      throw ERROR.EMAIL_ALREADY_EXISTS()
    }
    if (type === 'FORGOT_PASSWORD' && !user) {
      throw ERROR.EMAIL_NOT_FOUND()
    }
    const code = generateOtp()
    await this.verificationCodeRepository.create({ email, type, code })
    console.log('Mã OTP:', code)
    await this.emailService.sendOtp(email, code)
    return { message: 'Send Otp successfully' }
  }

  async register(input: Register) {
    const { email, code, password } = input
    const verificationCode = await this.getVerificationCodeOrThrow({
      email,
      type: 'VERIFY_EMAIL',
      code
    })
    const hash = this.passwordService.hash(password)
    input.password = hash

    const data = await this.prismaService.client.$transaction(async (tx) => {
      try {
        const user = await this.userService.create(input, tx)
        await this.verificationCodeRepository.delete(verificationCode.id, tx)
        return user
      } catch (err) {
        if (err instanceof DuplicateError) throw ERROR.EMAIL_ALREADY_EXISTS()
        throw err
      }
    })
    return data
  }

  async login(input: Login, meta: RequestMeta) {
    const { email, password } = input
    const { userAgent, ip } = meta
    const user = await this.userService.findByEmail(email)
    if (user === null || !this.passwordService.compare(password, user.password)) {
      throw ERROR.INVALID_EMAIL_OR_PASSWORD()
    }
    if (user.status === 'BANNED') {
      throw ERROR.USER_BANNED()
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
    await this.prismaService.client.$transaction(async (tx) => {
      const device = await this.deviceRepository.create({ userId: user.id, userAgent, ip }, tx)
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

  async refreshToken(token: string, ip: string) {
    const [{ userId }, refreshTokenDb] = await Promise.all([
      this.tokenService.verifyRefreshToken(token),
      this.refreshTokenRepository.find(token)
    ])
    if (!refreshTokenDb || refreshTokenDb.revokedAt) {
      throw ERROR.INVALID_REFRESH_TOKEN()
    }
    const user = await this.userService.getActiveOrThrow(userId)
    const [accessToken, refreshToken] = await Promise.all([
      this.tokenService.generateAccessToken({ roleId: user.roleId, userId }),
      this.tokenService.generateRefreshToken({ userId })
    ])
    const refreshTokenPayload = this.tokenService.decodeRefreshToken(refreshToken)
    await this.prismaService.client.$transaction(async (tx) => {
      const revokedRefreshToken = await this.refreshTokenRepository.revoke(token, tx)
      if (!revokedRefreshToken) {
        throw ERROR.INVALID_REFRESH_TOKEN()
      }
      const device = await this.deviceRepository.update(refreshTokenDb.deviceId, { ip }, tx)
      if (!device) throw ERROR.DEVICE_NOT_FOUND()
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
      throw ERROR.INVALID_REFRESH_TOKEN()
    }
    await this.prismaService.client.$transaction(async (tx) => {
      await this.refreshTokenRepository.revokeAllByDeviceId(refreshTokenDb.deviceId, tx)
      const device = await this.deviceRepository.update(refreshTokenDb.deviceId, { isActive: false }, tx)
      if (!device) throw ERROR.DEVICE_NOT_FOUND()
    })
    return { message: 'Logout successfully' }
  }

  async logoutAll(userId: number) {
    await this.prismaService.client.$transaction(async (tx) => {
      const devices = await this.deviceRepository.deactivateAllByUserId(userId, tx)
      const deviceIds = devices.map((device) => device.id)
      await this.refreshTokenRepository.revokeAllByDeviceIds(deviceIds, tx)
    })
    return { message: 'Logout all successfully' }
  }

  async forgotPassword(input: ForgotPassword) {
    const { email, code, newPassword } = input
    const verificationCode = await this.getVerificationCodeOrThrow({
      email,
      type: 'FORGOT_PASSWORD',
      code
    })
    const hash = this.passwordService.hash(newPassword)
    await this.prismaService.client.$transaction(async (tx) => {
      const user = await this.userService.updatePasswordByEmail({ email, password: hash }, tx)
      if (!user) {
        throw ERROR.EMAIL_NOT_FOUND()
      }
      const deletedVerificationCode = await this.verificationCodeRepository.delete(verificationCode.id, tx)
      if (!deletedVerificationCode) {
        throw ERROR.INVALID_CODE()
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
    const { accessToken, refreshToken } = await this.prismaService.client.$transaction(async (tx) => {
      let user: User | null | Omit<User, 'password'> = await this.userService.findByEmail(data.email!, tx)
      if (!user) {
        try {
          user = await this.userService.create({ name: data.name!, email: data.email!, password: '' }, tx)
        } catch (err) {
          if (err instanceof DuplicateError) user = await this.userService.findByEmail(data.email!, tx)
          else throw err
        }
      }
      if (!user) {
        throw ERROR.GOOGLE_LOGIN_CANCELED()
      }
      if (user.status === 'BANNED') {
        throw ERROR.USER_BANNED()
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
    const user = await this.userService.getActiveOrThrow(userId)
    if (user.totpSecret) {
      throw ERROR.TWO_FA_ALREADY_ENABLED()
    }
    const { totpSecret, totpUrl } = this.twoFactorAuthenticationService.generateTotpSecret(user.email)
    const token = await this.tokenService.generateSetup2FAToken({ userId: user.id, totpSecret })
    return { token, totpUrl }
  }

  async verify2FA(userId: number, input: Verify2FA) {
    const { token, totpCode } = input
    const payload = await this.tokenService.verifySetup2FAToken(token)
    if (payload.userId !== userId) {
      throw ERROR.USERID_MISMATCH()
    }
    const user = await this.userService.getActiveOrThrow(userId)
    if (user.totpSecret) {
      throw ERROR.TWO_FA_ALREADY_ENABLED()
    }
    this.verifyTotpCodeOrThrow({ email: user.email, totpSecret: payload.totpSecret, totpCode })
    await this.userService.updateTotpSecret(user.id, payload.totpSecret)
    return { message: '2FA has been enabled successfully' }
  }

  async login2FA(input: Login2FA, meta: RequestMeta) {
    const { token, code, totpCode } = input
    const { userAgent, ip } = meta
    const payload = await this.tokenService.verifyLogin2FAToken(token)
    const user = await this.userService.getActiveOrThrow(payload.userId)
    let verificationCode: VerificationCode
    if (!user.totpSecret) {
      throw ERROR.TWO_FA_NOT_ENABLED()
    }
    if (totpCode) {
      this.verifyTotpCodeOrThrow({ email: user.email, totpSecret: user.totpSecret, totpCode })
    } else if (code) {
      verificationCode = await this.getVerificationCodeOrThrow({
        email: user.email,
        type: 'LOGIN_2FA',
        code
      })
    }
    const [accessToken, refreshToken] = await Promise.all([
      this.tokenService.generateAccessToken({ userId: user.id, roleId: user.roleId }),
      this.tokenService.generateRefreshToken({ userId: user.id })
    ])
    const refreshTokenPayload = this.tokenService.decodeRefreshToken(refreshToken)
    await this.prismaService.client.$transaction(async (tx) => {
      if (code) {
        const deletedVerificationCode = await this.verificationCodeRepository.delete(verificationCode.id, tx)
        if (!deletedVerificationCode) {
          throw ERROR.INVALID_CODE()
        }
      }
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
    })
    return { accessToken, refreshToken }
  }

  async disable2FA(userId: number, input: Disable2FA) {
    const { code, totpCode } = input
    const user = await this.userService.getActiveOrThrow(userId)
    let verificationCode: VerificationCode
    if (!user.totpSecret) {
      throw ERROR.TWO_FA_NOT_ENABLED()
    }
    if (totpCode) {
      this.verifyTotpCodeOrThrow({ email: user.email, totpSecret: user.totpSecret, totpCode })
    } else if (code) {
      verificationCode = await this.getVerificationCodeOrThrow({
        email: user.email,
        type: 'DISABLE_2FA',
        code
      })
    }
    await this.prismaService.client.$transaction(async (tx) => {
      if (code) {
        const deletedVerificationCode = await this.verificationCodeRepository.delete(verificationCode.id, tx)
        if (!deletedVerificationCode) {
          throw ERROR.INVALID_CODE()
        }
      }
      await this.userService.updateTotpSecret(user.id, null, tx)
    })
    return { message: '2FA disabled successfully' }
  }

  private async getVerificationCodeOrThrow({ email, type, code }: Pick<VerificationCode, 'email' | 'type' | 'code'>) {
    const verificationCode = await this.verificationCodeRepository.find({ email, type, code })
    if (!verificationCode) {
      throw ERROR.INVALID_CODE()
    }
    if (verificationCode.expiresAt < new Date()) {
      throw ERROR.CODE_EXPIRED()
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
      throw ERROR.INVALID_TOTP_CODE()
    }
  }
}
