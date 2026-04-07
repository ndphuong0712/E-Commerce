import { AcceptInviteSchema, InviteMemberSchema, UpdateShopMemberSchema } from '@module/shop-member/shop-member.schema'
import { createZodDto } from 'nestjs-zod'

export class InviteMemberDto extends createZodDto(InviteMemberSchema) {}
export class AcceptInviteDto extends createZodDto(AcceptInviteSchema) {}
export class UpdateShopMemberDto extends createZodDto(UpdateShopMemberSchema) {}
