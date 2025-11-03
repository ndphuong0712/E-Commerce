export type AccessTokenPayloadType = {
  userId: number
  role: string
  exp: number
  iat: number
}

export type RefreshTokenPayloadType = {
  userId: number
  exp: number
  iat: number
}
