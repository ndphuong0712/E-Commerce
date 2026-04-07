import { Injectable } from '@nestjs/common'
import { ShopRepository } from '@module/shop/shop.repository'
import { ERROR } from '@common/constant/error.constant'
import { CreateShop, UpdateShop, UpdateShopForAdmin } from '@module/shop/shop.type'
import { PrismaService } from '@shared/service/prisma.service'
import { ShopMemberService } from '@module/shop-member/shop-member.service'
import { SHOP_ROLE } from '@common/constant/role.constant'
import { ShopRoleService } from '@module/shop-role/shop-role.service'
import { PaginationQuery } from '@common/type/pagination.type'

@Injectable()
export class ShopService {
  constructor(
    private readonly shopRepository: ShopRepository,
    private readonly shopMemberService: ShopMemberService,
    private readonly shopRoleService: ShopRoleService,
    private readonly prismaService: PrismaService
  ) {}

  create(userId: number, input: CreateShop) {
    return this.prismaService.client.$transaction(async (tx) => {
      const shop = await this.shopRepository.create(userId, input, tx)
      const role = await this.shopRoleService.findRoleByName(SHOP_ROLE.OWNER)
      if (!role) throw ERROR.SHOP_ROLE_NOT_FOUND()
      await this.shopMemberService.create({ roleId: role.id, shopId: shop.id, userId }, tx)
      return shop
    })
  }

  async getById(id: number) {
    const shop = await this.shopRepository.findById(id)
    if (!shop) throw ERROR.SHOP_NOT_FOUND()
    return shop
  }

  async update(id: number, input: UpdateShop) {
    const shop = await this.shopRepository.update(id, input)
    if (!shop) throw ERROR.SHOP_NOT_FOUND()
    return shop
  }

  async delete(id: number) {
    const shop = await this.shopRepository.softDelete(id)
    if (!shop) throw ERROR.SHOP_NOT_FOUND()
    return shop
  }

  findList(query: PaginationQuery) {
    return this.shopRepository.findList(query)
  }

  async updateByAdmin(id: number, input: UpdateShopForAdmin) {
    const shop = await this.shopRepository.update(id, input)
    if (!shop) throw ERROR.SHOP_NOT_FOUND()
    return shop
  }
}
