import { PermissionModule } from '@module/permission/permission.module'
import { ShopRoleController } from '@module/shop-role/shop-role.controller'
import { ShopRoleRepository } from '@module/shop-role/shop-role.repository'
import { ShopRoleService } from '@module/shop-role/shop-role.service'
import { Module } from '@nestjs/common'

@Module({
  imports: [PermissionModule],
  controllers: [ShopRoleController],
  providers: [ShopRoleService, ShopRoleRepository],
  exports: [ShopRoleService]
})
export class ShopRoleModule {}
