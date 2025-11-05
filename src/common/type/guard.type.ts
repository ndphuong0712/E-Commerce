import { UserRole } from 'prisma/generated/prisma'

export type GuardType = 'None' | 'BearerToken'
export type ConditionGuardType = 'And' | 'Or'
export type RoleTypes = UserRole
export type AppGuardMetadataType = {
  guardTypes: GuardType[]
  options: { condition: ConditionGuardType; roles: RoleTypes }
}
