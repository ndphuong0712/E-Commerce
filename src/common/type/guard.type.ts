export type GuardType = 'AccessToken' | 'AccessTokenShop'
export type ConditionGuard = 'And' | 'Or'
export type AppGuardMetadata = {
  guardTypes: GuardType[]
  options: { condition: ConditionGuard }
}
