import { ShopRoleRepository } from '@module/shop-role/shop-role.repository'
import { Injectable } from '@nestjs/common'
import { ERROR } from '@common/constant/error.constant'

@Injectable()
export class ShopRoleService {
  constructor(private readonly shopRoleRepository: ShopRoleRepository) {}

  async getById(id: number) {
    const role = await this.shopRoleRepository.findByIdWithPermissions(id)
    if (!role) throw ERROR.SHOP_ROLE_NOT_FOUND()
    return role
  }

  getAll() {
    return this.shopRoleRepository.findAll()
  }

  async findRoleByName(name: string) {
    return this.shopRoleRepository.findRoleByName(name)
  }
}
