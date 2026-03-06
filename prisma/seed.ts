import { PrismaClient } from './generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import 'dotenv/config'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

async function main() {
  await prisma.role.createMany({
    data: [{ name: 'user' }, { name: 'admin' }]
  })
}

main()
  .then(() => console.log('Seed data successfully'))
  .catch((err) => console.log('Seed data error:', err))
  .finally(() => prisma.$disconnect())
