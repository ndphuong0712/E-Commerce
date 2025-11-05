import { APP_GUARD_KEY } from '@common/constant/guard.constant'
import { ConditionGuardType, GuardType, RoleTypes } from '@common/type/guard.type'
import { SetMetadata } from '@nestjs/common'

const EnableGuards = (
  guardTypes: GuardType[],
  { condition = 'And', roles = ['ADMIN', 'USER'] }: { condition?: ConditionGuardType; roles?: RoleTypes[] } = {}
) => SetMetadata(APP_GUARD_KEY, { guardTypes, options: { condition, roles } })

export default EnableGuards
