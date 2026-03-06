import { DefaultArgs } from '@prisma/client/runtime/client'
import { PrismaClient } from 'prisma/generated/prisma/client'

export type Tx = Omit<
  PrismaClient<never, undefined, DefaultArgs>,
  '$connect' | '$disconnect' | '$on' | '$transaction' | '$extends'
>
