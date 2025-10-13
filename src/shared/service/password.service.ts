import { EnvType } from '@common/config/env.config'
import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { compareSync, hashSync } from 'bcryptjs'

@Injectable()
export class PasswordService {
  constructor(private readonly configService: ConfigService<EnvType>) {}

  hash(password: string) {
    return hashSync(password, this.configService.get('BCRYPT_SALT'))
  }

  compare(plain: string, hash: string) {
    return compareSync(plain, hash)
  }
}
