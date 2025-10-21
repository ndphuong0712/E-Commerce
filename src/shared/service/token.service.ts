import { EnvType } from '@common/config/env.config'
import { AccessTokenPayloadType, RefreshTokenPayloadType } from '@common/type/token.type'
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

  generateAccessToken(payload: Pick<AccessTokenPayloadType, 'deviceId' | 'userId' | 'role'>) {
    return this.jwtService.signAsync(
      { ...payload, uuid: uuid() },
      {
        secret: this.configService.get('ACCESS_TOKEN_SECRET'),
        expiresIn: this.configService.get('ACCESS_TOKEN_EXPIRES_IN')
      }
    )
  }

  generateRefreshToken(payload: Pick<RefreshTokenPayloadType, 'userId' | 'role'>) {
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
}
