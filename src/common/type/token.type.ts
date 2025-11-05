type JwtBasePayloadType = {
  iat: number
  exp: number
}

export type AccessTokenPayloadType = {
  userId: number
  role: string
} & JwtBasePayloadType

export type RefreshTokenPayloadType = {
  userId: number
} & JwtBasePayloadType

export type Setup2FATokenPayloadType = {
  userId: number
  totpSecret: string
} & JwtBasePayloadType

export type Login2FATokenPayloadType = Omit<Setup2FATokenPayloadType, 'totpSecret'>
