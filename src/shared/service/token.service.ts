import { EnvType } from '@common/config/env.config'
import {
  AccessTokenPayloadType,
  Login2FATokenPayloadType,
  RefreshTokenPayloadType,
  Setup2FATokenPayloadType
} from '@common/type/token.type'
import { Injectable, UnauthorizedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import { v4 as uuid } from 'uuid'

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService<EnvType>
  ) {}

  generateAccessToken(payload: Pick<AccessTokenPayloadType, 'userId' | 'role'>) {
    return this.jwtService.signAsync(
      { ...payload, uuid: uuid() },
      {
        secret: this.configService.get('ACCESS_TOKEN_SECRET'),
        expiresIn: this.configService.get('ACCESS_TOKEN_EXPIRES_IN')
      }
    )
  }

  generateRefreshToken(payload: Pick<RefreshTokenPayloadType, 'userId'>) {
    return this.jwtService.signAsync(
      { ...payload, uuid: uuid() },
      {
        secret: this.configService.get('REFRESH_TOKEN_SECRET'),
        expiresIn: this.configService.get('REFRESH_TOKEN_EXPIRES_IN')
      }
    )
  }

  async verifyAccessToken(token: string): Promise<AccessTokenPayloadType> {
    try {
      return await this.jwtService.verifyAsync(token, { secret: this.configService.get('ACCESS_TOKEN_SECRET') })
    } catch (err) {
      throw new UnauthorizedException({ error: err.message })
    }
  }

  async verifyRefreshToken(token: string): Promise<RefreshTokenPayloadType> {
    try {
      return await this.jwtService.verifyAsync(token, { secret: this.configService.get('REFRESH_TOKEN_SECRET') })
    } catch (err) {
      throw new UnauthorizedException({ error: err.message })
    }
  }

  decodeRefreshToken(token: string): RefreshTokenPayloadType {
    return this.jwtService.decode(token)
  }

  generateSetup2FAToken(payload: Pick<Setup2FATokenPayloadType, 'userId' | 'totpSecret'>) {
    return this.jwtService.signAsync(
      { ...payload, uuid: uuid() },
      {
        secret: this.configService.get('SETUP_2FA_TOKEN_SECRET'),
        expiresIn: this.configService.get('SETUP_2FA_TOKEN_EXPIRES_IN')
      }
    )
  }

  generateLogin2FAToken(payload: Pick<Login2FATokenPayloadType, 'userId'>) {
    return this.jwtService.signAsync(
      { ...payload, uuid: uuid() },
      {
        secret: this.configService.get('LOGIN_2FA_TOKEN_SECRET'),
        expiresIn: this.configService.get('LOGIN_2FA_TOKEN_EXPIRES_IN')
      }
    )
  }

  async verifySetup2FAToken(token: string): Promise<Setup2FATokenPayloadType> {
    try {
      return await this.jwtService.verifyAsync(token, { secret: this.configService.get('SETUP_2FA_TOKEN_SECRET') })
    } catch (err) {
      throw new UnauthorizedException({ error: err.message })
    }
  }

  async verifyLogin2FAToken(token: string): Promise<Login2FATokenPayloadType> {
    try {
      return await this.jwtService.verifyAsync(token, { secret: this.configService.get('LOGIN_2FA_TOKEN_SECRET') })
    } catch (err) {
      throw new UnauthorizedException({ error: err.message })
    }
  }
}
