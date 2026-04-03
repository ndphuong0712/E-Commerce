type JwtBasePayload = {
  iat: number
  exp: number
}

export type AccessTokenPayload = {
  userId: number
  roleId: number
} & JwtBasePayload

export type RefreshTokenPayload = {
  userId: number
} & JwtBasePayload

export type Setup2FATokenPayload = {
  userId: number
  totpSecret: string
} & JwtBasePayload

export type Login2FATokenPayload = Omit<Setup2FATokenPayload, 'totpSecret'>

export type InviteMemberTokenPayload = {
  shopId: number
  roleId: number
  userId: number
} & JwtBasePayload
