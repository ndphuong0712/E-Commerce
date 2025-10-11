import { UserRepository } from '@module/user/user.repository'
import { Injectable } from '@nestjs/common'

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  findUserByEmail(email: string) {
    return this.userRepository.findUserByEmail(email)
  }
}
