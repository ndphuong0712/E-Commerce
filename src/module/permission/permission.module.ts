import { Module } from '@nestjs/common'
import { PermissionService } from '@module/permission/permission.service'
import { PermissionController } from '@module/permission/permission.controller'
import { PermissionRepository } from '@module/permission/permission.repository'

@Module({
  controllers: [PermissionController],
  providers: [PermissionService, PermissionRepository],
  exports: [PermissionService]
})
export class PermissionModule {}
