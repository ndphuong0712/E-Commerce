import { Env } from '@common/config/env.config'
import { ERROR } from '@common/constant/error.constant'
import {
  AccessTokenPayload,
  InviteMemberTokenPayload,
  Login2FATokenPayload,
  RefreshTokenPayload,
  Setup2FATokenPayload
} from '@common/type/token.type'
import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import { v4 as uuid } from 'uuid'

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService<Env>
  ) {}

  generateAccessToken(payload: Pick<AccessTokenPayload, 'userId' | 'roleId'>) {
    return this.jwtService.signAsync(
      { ...payload, uuid: uuid() },
      {
        secret: this.configService.get('ACCESS_TOKEN_SECRET'),
        expiresIn: this.configService.get('ACCESS_TOKEN_EXPIRES_IN')
      }
    )
  }

  generateRefreshToken(payload: Pick<RefreshTokenPayload, 'userId'>) {
    return this.jwtService.signAsync(
      { ...payload, uuid: uuid() },
      {
        secret: this.configService.get('REFRESH_TOKEN_SECRET'),
        expiresIn: this.configService.get('REFRESH_TOKEN_EXPIRES_IN')
      }
    )
  }

  generateInviteMemberToken(payload: Pick<InviteMemberTokenPayload, 'roleId' | 'shopId' | 'userId'>) {
    return this.jwtService.signAsync(
      { ...payload, uuid: uuid() },
      {
        secret: this.configService.get('INVITE_MEMBER_SECRET'),
        expiresIn: this.configService.get('INVITE_MEMBER_EXPIRES_IN')
      }
    )
  }

  async verifyAccessToken(token: string): Promise<AccessTokenPayload> {
    try {
      return await this.jwtService.verifyAsync(token, { secret: this.configService.get('ACCESS_TOKEN_SECRET') })
    } catch (err: any) {
      throw ERROR.UNAUTHORIZED_WITH_MESSAGE(err.message)
    }
  }

  async verifyRefreshToken(token: string): Promise<RefreshTokenPayload> {
    try {
      return await this.jwtService.verifyAsync(token, { secret: this.configService.get('REFRESH_TOKEN_SECRET') })
    } catch (err: any) {
      throw ERROR.UNAUTHORIZED_WITH_MESSAGE(err.message)
    }
  }

  decodeRefreshToken(token: string): RefreshTokenPayload {
    return this.jwtService.decode(token)
  }

  generateSetup2FAToken(payload: Pick<Setup2FATokenPayload, 'userId' | 'totpSecret'>) {
    return this.jwtService.signAsync(
      { ...payload, uuid: uuid() },
      {
        secret: this.configService.get('SETUP_2FA_TOKEN_SECRET'),
        expiresIn: this.configService.get('SETUP_2FA_TOKEN_EXPIRES_IN')
      }
    )
  }

  generateLogin2FAToken(payload: Pick<Login2FATokenPayload, 'userId'>) {
    return this.jwtService.signAsync(
      { ...payload, uuid: uuid() },
      {
        secret: this.configService.get('LOGIN_2FA_TOKEN_SECRET'),
        expiresIn: this.configService.get('LOGIN_2FA_TOKEN_EXPIRES_IN')
      }
    )
  }

  async verifySetup2FAToken(token: string): Promise<Setup2FATokenPayload> {
    try {
      return await this.jwtService.verifyAsync(token, { secret: this.configService.get('SETUP_2FA_TOKEN_SECRET') })
    } catch (err: any) {
      throw ERROR.UNAUTHORIZED_WITH_MESSAGE(err.message)
    }
  }

  async verifyLogin2FAToken(token: string): Promise<Login2FATokenPayload> {
    try {
      return await this.jwtService.verifyAsync(token, { secret: this.configService.get('LOGIN_2FA_TOKEN_SECRET') })
    } catch (err: any) {
      throw ERROR.UNAUTHORIZED_WITH_MESSAGE(err.message)
    }
  }

  async verifyInviteMemberToken(token: string): Promise<InviteMemberTokenPayload> {
    try {
      return await this.jwtService.verifyAsync(token, { secret: this.configService.get('INVITE_MEMBER_SECRET') })
    } catch (err: any) {
      throw ERROR.UNAUTHORIZED_WITH_MESSAGE(err.message)
    }
  }
}
