import { Module } from '@nestjs/common'
import { ProfileController } from '@module/profile/profile.controller'
import { ProfileService } from '@module/profile/profile.service'
import { UserModule } from '@module/user/user.module'

@Module({
  imports: [UserModule],
  controllers: [ProfileController],
  providers: [ProfileService]
})
export class ProfileModule {}
