import { Env } from '@common/config/env.config'
import { SHOP_ROLE } from '@common/constant/role.constant'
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
  const userRolePermissionsData: { method: Permission['method']; path: string }[] = [
    { method: 'POST', path: '/auth/logout-all' },
    { method: 'POST', path: '/auth/2fa/enable' },
    { method: 'POST', path: '/auth/2fa/verify' },
    { method: 'POST', path: '/auth/2fa/disable' },
    { method: 'POST', path: '/media/create-presigned-url' },
    { method: 'GET', path: '/me' },
    { method: 'PUT', path: '/me' },
    { method: 'PUT', path: '/me/password' },
    { method: 'POST', path: '/shop' },
    { method: 'POST', path: '/shop-member/accept' },
    { method: 'GET', path: '/shop-member/shop' },
    { method: 'POST', path: '/cart-item' },
    { method: 'PUT', path: '/cart-item/:id' },
    { method: 'POST', path: '/cart-item/delete' },
    { method: 'GET', path: '/cart-item' }
  ]
  const permissions = await prismaService.permission.findMany({ where: { deletedAt: null } })
  const userRolePermissions = permissions.filter((permission) =>
    userRolePermissionsData.some((item) => item.path === permission.path && item.method === permission.method)
  )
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
    update: { permissions: { set: userRolePermissions.map((item) => ({ id: item.id })) } },
    create: { name: 'user', permissions: { connect: userRolePermissions.map((item) => ({ id: item.id })) } }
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

  // category
  const categories = [
    {
      name: 'Điện tử',
      image: 'https://picsum.photos/seed/electronics/200',
      children: [
        { name: 'Điện thoại', image: 'https://picsum.photos/seed/smartphones/200' },
        { name: 'Máy tính xách tay', image: 'https://picsum.photos/seed/laptops/200' },
        { name: 'Máy ảnh', image: 'https://picsum.photos/seed/cameras/200' },
        { name: 'Tai nghe', image: 'https://picsum.photos/seed/headphones/200' }
      ]
    },
    {
      name: 'Thời trang',
      image: 'https://picsum.photos/seed/fashion/200',
      children: [
        { name: 'Thời trang nam', image: 'https://picsum.photos/seed/men-clothing/200' },
        { name: 'Thời trang nữ', image: 'https://picsum.photos/seed/women-clothing/200' },
        { name: 'Giày dép', image: 'https://picsum.photos/seed/shoes/200' },
        { name: 'Phụ kiện', image: 'https://picsum.photos/seed/accessories/200' }
      ]
    },
    {
      name: 'Nhà cửa & Đời sống',
      image: 'https://picsum.photos/seed/home/200',
      children: [
        { name: 'Nội thất', image: 'https://picsum.photos/seed/furniture/200' },
        { name: 'Đồ gia dụng', image: 'https://picsum.photos/seed/kitchenware/200' },
        { name: 'Trang trí', image: 'https://picsum.photos/seed/decor/200' },
        { name: 'Chăn ga gối nệm', image: 'https://picsum.photos/seed/bedding/200' }
      ]
    },
    {
      name: 'Sắc đẹp & Sức khỏe',
      image: 'https://picsum.photos/seed/beauty/200',
      children: [
        { name: 'Chăm sóc da', image: 'https://picsum.photos/seed/skincare/200' },
        { name: 'Trang điểm', image: 'https://picsum.photos/seed/makeup/200' },
        { name: 'Chăm sóc cá nhân', image: 'https://picsum.photos/seed/personal-care/200' },
        { name: 'Thực phẩm chức năng', image: 'https://picsum.photos/seed/supplements/200' }
      ]
    },
    {
      name: 'Đồ chơi & Sở thích',
      image: 'https://picsum.photos/seed/toys/200',
      children: [
        { name: 'Mô hình', image: 'https://picsum.photos/seed/action-figures/200' },
        { name: 'Trò chơi trí tuệ', image: 'https://picsum.photos/seed/board-games/200' },
        { name: 'Búp bê', image: 'https://picsum.photos/seed/dolls/200' },
        { name: 'Xếp hình', image: 'https://picsum.photos/seed/puzzles/200' }
      ]
    },
    {
      name: 'Thể thao & Dã ngoại',
      image: 'https://picsum.photos/seed/sports/200',
      children: [
        { name: 'Dụng cụ tập thể dục', image: 'https://picsum.photos/seed/exercise/200' },
        { name: 'Đồ cắm trại', image: 'https://picsum.photos/seed/camping/200' },
        { name: 'Xe đạp', image: 'https://picsum.photos/seed/cycling/200' },
        { name: 'Đồ thể thao', image: 'https://picsum.photos/seed/sportswear/200' }
      ]
    },
    {
      name: 'Ô tô & Xe máy',
      image: 'https://picsum.photos/seed/automotive/200',
      children: [
        { name: 'Phụ kiện ô tô', image: 'https://picsum.photos/seed/car-acc/200' },
        { name: 'Phụ tùng xe máy', image: 'https://picsum.photos/seed/moto-parts/200' },
        { name: 'Dụng cụ sửa chữa', image: 'https://picsum.photos/seed/tools/200' },
        { name: 'Đồ vệ sinh xe', image: 'https://picsum.photos/seed/cleaning/200' }
      ]
    },
    {
      name: 'Bách hóa',
      image: 'https://picsum.photos/seed/groceries/200',
      children: [
        { name: 'Đồ ăn vặt', image: 'https://picsum.photos/seed/snacks/200' },
        { name: 'Đồ uống', image: 'https://picsum.photos/seed/beverages/200' },
        { name: 'Thực phẩm tươi sống', image: 'https://picsum.photos/seed/fresh/200' },
        { name: 'Gia vị & Đồ khô', image: 'https://picsum.photos/seed/pantry/200' }
      ]
    },
    {
      name: 'Sách & Văn phòng phẩm',
      image: 'https://picsum.photos/seed/books/200',
      children: [
        { name: 'Sách văn học', image: 'https://picsum.photos/seed/fiction/200' },
        { name: 'Sách kỹ năng', image: 'https://picsum.photos/seed/nonfiction/200' },
        { name: 'Dụng cụ học tập', image: 'https://picsum.photos/seed/school/200' },
        { name: 'Dụng cụ vẽ', image: 'https://picsum.photos/seed/art/200' }
      ]
    },
    {
      name: 'Thú cưng',
      image: 'https://picsum.photos/seed/pets/200',
      children: [
        { name: 'Thức ăn cho chó', image: 'https://picsum.photos/seed/dogfood/200' },
        { name: 'Đồ chơi cho mèo', image: 'https://picsum.photos/seed/cattoys/200' },
        { name: 'Bể cá', image: 'https://picsum.photos/seed/aquarium/200' },
        { name: 'Lồng chim', image: 'https://picsum.photos/seed/birdcages/200' }
      ]
    },
    {
      name: 'Mẹ & Bé',
      image: 'https://picsum.photos/seed/baby/200',
      children: [
        { name: 'Quần áo sơ sinh', image: 'https://picsum.photos/seed/baby-clothing/200' },
        { name: 'Tã bỉm', image: 'https://picsum.photos/seed/diapers/200' },
        { name: 'Đồ chơi trẻ em', image: 'https://picsum.photos/seed/kid-toys/200' },
        { name: 'Xe đẩy', image: 'https://picsum.photos/seed/strollers/200' }
      ]
    },
    {
      name: 'Dịch vụ',
      image: 'https://picsum.photos/seed/services/200',
      children: [
        { name: 'Lắp đặt', image: 'https://picsum.photos/seed/installation/200' },
        { name: 'Bảo trì', image: 'https://picsum.photos/seed/maintenance/200' },
        { name: 'Vệ sinh', image: 'https://picsum.photos/seed/cleaning-service/200' },
        { name: 'Sửa chữa', image: 'https://picsum.photos/seed/repair/200' }
      ]
    }
  ]

  for (const categoryData of categories) {
    const parent = await prismaService.category.upsert({
      where: { name: categoryData.name, deletedAt: null },
      update: { image: categoryData.image },
      create: { name: categoryData.name, image: categoryData.image }
    })

    for (const childData of categoryData.children) {
      await prismaService.category.upsert({
        where: { name: childData.name, deletedAt: null },
        update: { image: childData.image, parentCategoryId: parent.id },
        create: { name: childData.name, image: childData.image, parentCategoryId: parent.id }
      })
    }
  }

  // shop-role
  const ownerRolePermissionsData: {
    method: string
    path: string
  }[] = [
    { method: 'GET', path: '/shop-role' },
    { method: 'PUT', path: '/shop' },
    { method: 'DELETE', path: '/shop' },
    { method: 'POST', path: '/shop-member/invite' },
    { method: 'GET', path: '/shop-member/:id' },
    { method: 'GET', path: '/shop-member' },
    { method: 'GET', path: '/shop-member/me' },
    { method: 'PUT', path: '/shop-member/:id' },
    { method: 'DELETE', path: '/shop-member/:id' },
    { method: 'POST', path: '/product' },
    { method: 'GET', path: '/product/:id' },
    { method: 'PUT', path: '/product/:id' },
    { method: 'DELETE', path: '/product/:id' },
    { method: 'GET', path: '/product' }
  ]
  const managerRolePermissionsData: {
    method: string
    path: string
  }[] = []
  const staffRolePermissionsData: {
    method: string
    path: string
  }[] = []
  const supportRolePermissionsData: {
    method: string
    path: string
  }[] = []

  const ownerRolePermissions = permissions.filter((permission) =>
    ownerRolePermissionsData.some((item) => item.path === permission.path && item.method === permission.method)
  )

  const managerRolePermissions = permissions.filter((permission) =>
    managerRolePermissionsData.some((item) => item.path === permission.path && item.method === permission.method)
  )

  const staffRolePermissions = permissions.filter((permission) =>
    staffRolePermissionsData.some((item) => item.path === permission.path && item.method === permission.method)
  )

  const supportRolePermissions = permissions.filter((permission) =>
    supportRolePermissionsData.some((item) => item.path === permission.path && item.method === permission.method)
  )

  const shopRolePermissionsMap: Record<SHOP_ROLE, any> = {
    owner: ownerRolePermissions.map((item) => ({ id: item.id })),
    manager: managerRolePermissions.map((item) => ({ id: item.id })),
    staff: staffRolePermissions.map((item) => ({ id: item.id })),
    support: supportRolePermissions.map((item) => ({ id: item.id }))
  }

  const shopRoleNames = [SHOP_ROLE.OWNER, SHOP_ROLE.MANAGER, SHOP_ROLE.STAFF, SHOP_ROLE.SUPPORT]
  const [ownerRole, managerRole, staffRole, supportRole] = await Promise.all(
    shopRoleNames.map((name) =>
      prismaService.shopRole.upsert({
        where: { name },
        update: { permissions: { set: shopRolePermissionsMap[name] } },
        create: { name, description: '', permissions: { connect: shopRolePermissionsMap[name] } }
      })
    )
  )
}

main()
  .then(() => console.log('Seed data successfully'))
  .catch((err) => console.log('Seed data error:', err))
  .finally(() => process.exit(0))
