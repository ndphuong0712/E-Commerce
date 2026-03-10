import { Module } from '@nestjs/common'
import { RoleController } from './role.controller'
import { RoleService } from './role.service'
import { RoleRepository } from '@module/role/role.repository'

@Module({
  controllers: [RoleController],
  providers: [RoleService, RoleRepository]
})
export class RoleModule {}
