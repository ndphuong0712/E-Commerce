export type GuardType = 'AccessToken' | 'AccessTokenShop' | 'None'
export type ConditionGuard = 'And' | 'Or'
export type AppGuardMetadata = {
  guardTypes: GuardType[]
  options: { condition: ConditionGuard }
}
