import { CreateShopMemberSchema, InviteMemberSchema } from '@module/shop-member/shop-member.schema'
import z from 'zod'

export type CreateShopMember = z.infer<typeof CreateShopMemberSchema>
export type InviteMember = z.infer<typeof InviteMemberSchema>
