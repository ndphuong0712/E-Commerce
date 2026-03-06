import { APP_GUARD_KEY } from '@common/constant/guard.constant'
import { ConditionGuard, GuardType } from '@common/type/guard.type'
import { SetMetadata } from '@nestjs/common'

const EnableGuards = (guardTypes: GuardType[], { condition = 'And' }: { condition?: ConditionGuard } = {}) =>
  SetMetadata(APP_GUARD_KEY, { guardTypes, options: { condition } })

export default EnableGuards
