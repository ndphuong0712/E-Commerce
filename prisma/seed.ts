import { Env } from '@common/config/env.config'
import { Permission } from '@module/permission/permission.type'
import { ConfigService } from '@nestjs/config'
import { NestFactory } from '@nestjs/core'
import { PasswordService } from '@shared/service/password.service'
import { PrismaService } from '@shared/service/prisma.service'
import { AppModule } from 'src/app.module'

async function main() {
  const app = await NestFactory.create(AppModule)
  const configService = app.get(ConfigService<Env>)
  const port = configService.get('PORT') as number
  await app.listen(port + 1)
  const server = app.getHttpAdapter().getInstance()
  const prismaService = app.get(PrismaService)
  const passwordService = app.get(PasswordService)

  // permission
  const availableRoutes: { path: string; method: Permission['method']; name: string; module: string }[] =
    server.router.stack
      .filter((layer) => layer.route)
      .map((layer) => {
        const path: string = layer.route.path
        const method = Object.keys(layer.route.methods)[0].toUpperCase()
        const module = path.split('/')[1]
        return { path, method, name: `${method}-${path}`, module: module === '' ? 'root' : module }
      })
  const permissionsInDb = await prismaService.permission.findMany({ where: { deletedAt: null } })
  const availableRoutesMap = availableRoutes.reduce((acc, item) => {
    acc[`${item.method}-${item.path}`] = item
    return acc
  }, {})
  const permissionsInDbMap = permissionsInDb.reduce((acc, item) => {
    acc[`${item.method}-${item.path}`] = item
    return acc
  }, {})
  const permissionsToDelete = permissionsInDb.filter((item) => !availableRoutesMap[`${item.method}-${item.path}`])
  const permissionsToCreate = availableRoutes.filter((item) => !permissionsInDbMap[`${item.method}-${item.path}`])
  if (permissionsToDelete.length > 0) {
    await prismaService.permission.deleteMany({ where: { id: { in: permissionsToDelete.map((item) => item.id) } } })
  }
  if (permissionsToCreate.length > 0) {
    await prismaService.permission.createMany({ data: permissionsToCreate })
  }

  // role
  const permissions = await prismaService.permission.findMany({ where: { deletedAt: null } })
  const adminRole = await prismaService.role.upsert({
    where: { name: 'admin', deletedAt: null },
    update: { permissions: { set: permissions.map((item) => ({ id: item.id })) } },
    create: { name: 'admin', permissions: { connect: permissions.map((item) => ({ id: item.id })) } }
  })
  const operatorRole = await prismaService.role.upsert({
    where: { name: 'operator', deletedAt: null },
    update: {},
    create: { name: 'operator' }
  })
  const userRole = await prismaService.role.upsert({
    where: { name: 'user', deletedAt: null },
    update: {},
    create: { name: 'user' }
  })

  // user
  const users = await prismaService.user.findMany({
    where: { email: { in: ['admin@dp.com', 'user@dp.com', 'operator@dp.com'] }, deletedAt: null }
  })
  if (users.length === 0) {
    await prismaService.user.createMany({
      data: [
        {
          email: 'admin@dp.com',
          name: 'admin',
          roleId: adminRole.id,
          password: passwordService.hash('123456')
        },
        {
          email: 'user@dp.com',
          name: 'user',
          roleId: userRole.id,
          password: passwordService.hash('123456')
        },
        {
          email: 'operator@dp.com',
          name: 'operator',
          roleId: operatorRole.id,
          password: passwordService.hash('123456')
        }
      ]
    })
  }
}

main()
  .then(() => console.log('Seed data successfully'))
  .catch((err) => console.log('Seed data error:', err))
  .finally(() => process.exit(0))
