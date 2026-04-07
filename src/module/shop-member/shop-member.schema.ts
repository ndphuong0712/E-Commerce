import z from 'zod'

export const ShopMemberShema = z.object({
  id: z.int(),
  shopId: z.int(),
  userId: z.int(),
  roleId: z.int(),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullable()
})

export const CreateShopMemberSchema = ShopMemberShema.pick({
  shopId: true,
  userId: true,
  roleId: true
})

export const InviteMemberSchema = ShopMemberShema.pick({
  roleId: true
}).extend({ email: z.email() })

export const AcceptInviteSchema = z.object({
  token: z.string()
})

export const UpdateShopMemberSchema = ShopMemberShema.pick({ roleId: true })
