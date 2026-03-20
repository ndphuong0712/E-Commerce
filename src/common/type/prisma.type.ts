import { createPrisma } from '@shared/service/prisma.service'

export type PrismaType = ReturnType<typeof createPrisma>
export type Tx = Omit<PrismaType, '$extends' | '$transaction' | '$disconnect' | '$connect' | '$on'>
