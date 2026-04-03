import { Injectable } from '@nestjs/common'
import { Prisma } from '@prisma/client'
import { ERROR } from '@common/constant/error.constant'
import { ShopMemberRepository } from '@module/shop-member/shop-member.repository'
import { CreateShopMember, InviteMember } from '@module/shop-member/shop-member.type'
import { DuplicateError } from '@common/error/duplicate.error'
import { ForeignKeyConstraintError } from '@common/error/foreign-key-constraint.error'
import { Tx } from '@common/type/prisma.type'
import { UserService } from '@module/user/user.service'
import { DatabaseService } from '@shared/service/database.service'
import { EmailService } from '@shared/service/email.service'
import { TokenService } from '@shared/service/token.service'
import { SHOP_ROLE } from '@common/constant/role.constant'

@Injectable()
export class ShopMemberService {
  constructor(
    private readonly shopMemberRepository: ShopMemberRepository,
    private readonly userService: UserService,
    private readonly databaseService: DatabaseService,
    private readonly emailService: EmailService,
    private readonly tokenService: TokenService
  ) {}

  async create(input: CreateShopMember, tx?: Tx) {
    try {
      return await this.shopMemberRepository.create(input, tx)
    } catch (err) {
      console.log(err)
      if (err instanceof DuplicateError) {
        throw ERROR.SHOP_MEMBER_ALREADY_EXISTS()
      }
      if (err instanceof ForeignKeyConstraintError) {
        throw ERROR.INVALID_SHOP_OR_USER_OR_SHOP_ROLE()
      }
      throw err
    }
  }

  async inviteMember(shopId: number, input: InviteMember) {
    const [user, role, shop] = await Promise.all([
      this.userService.findByEmail(input.email),
      this.databaseService.findShopRoleById(input.roleId),
      this.databaseService.findShopById(shopId)
    ])

    if (!user) throw ERROR.EMAIL_NOT_FOUND()
    if (!role) throw ERROR.SHOP_ROLE_NOT_FOUND()
    if (!shop) throw ERROR.SHOP_NOT_FOUND

    if (role.name === SHOP_ROLE.OWNER) throw ERROR.CANNOT_INVITE_OWNER_ROLE()

    const shopMember = await this.shopMemberRepository.findByShopIdUserId(shopId, user.id)
    if (shopMember) {
      throw ERROR.USER_ALREADY_MEMBER()
    }

    const token = await this.tokenService.generateInviteMemberToken({ roleId: role.id, userId: user.id, shopId })
    console.log(token)
    await this.emailService.sendMemberInvite({ email: input.email, roleName: role.name, shopName: shop.name, token })
    return { message: 'Invite member successfully' }
  }

  async acceptInvite(userId: number, token: string) {
    try {
      const payload = await this.tokenService.verifyInviteMemberToken(token)
      if (userId !== payload.userId) throw ERROR.INVALID_INVITE()
      const [role, shop] = await Promise.all([
        this.databaseService.findShopRoleById(payload.roleId),
        this.databaseService.findShopById(payload.shopId)
      ])
      if (!role) throw ERROR.SHOP_ROLE_NOT_FOUND()
      if (!shop) throw ERROR.SHOP_NOT_FOUND()
      const shopMember = await this.shopMemberRepository.create({
        roleId: payload.roleId,
        userId: payload.userId,
        shopId: payload.shopId
      })
      return shopMember
    } catch (error) {
      if (error instanceof DuplicateError) throw ERROR.USER_ALREADY_MEMBER()
      if (error instanceof ForeignKeyConstraintError) throw ERROR.INVALID_SHOP_OR_USER_OR_SHOP_ROLE()
      throw error
    }
  }
}
