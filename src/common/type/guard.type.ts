export type GuardType = 'None' | 'BearerToken'
export type ConditionGuard = 'And' | 'Or'
export type AppGuardMetadata = {
  guardTypes: GuardType[]
  options: { condition: ConditionGuard }
}
