import { Module } from '@nestjs/common'
import { RoleController } from '@module/role/role.controller'
import { RoleService } from '@module/role/role.service'
import { RoleRepository } from '@module/role/role.repository'
import { PermissionModule } from '@module/permission/permission.module'
import { UserModule } from '@module/user/user.module'

@Module({
  imports: [PermissionModule, UserModule],
  controllers: [RoleController],
  providers: [RoleService, RoleRepository]
})
export class RoleModule {}
