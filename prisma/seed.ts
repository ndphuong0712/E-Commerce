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
  const availableRoutes: { path: string; method: Permission['method']; name: string }[] = server.router.stack
    .filter((layer) => layer.route)
    .map((layer) => {
      const path = layer.route.path
      const method = Object.keys(layer.route.methods)[0].toUpperCase()
      return { path, method, name: `${method}-${path}` }
    })
  const permissionsInDb = await prismaService.permission.findMany()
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
  const roles = await prismaService.role.findMany()
  if (roles.length === 0) {
    await prismaService.role.createMany({ data: [{ name: 'user' }, { name: 'admin' }] })
  }

  // user
  const users = await prismaService.user.findMany({ where: { email: { in: ['admin@gmail.com', 'test@gmail.com'] } } })
  if (users.length === 0) {
    await prismaService.user.createMany({
      data: [
        {
          email: 'admin@gmail.com',
          name: 'admin',
          roleId: 2,
          password: passwordService.hash('123456')
        },
        {
          email: 'test@gmail.com',
          name: 'test',
          roleId: 1,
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
