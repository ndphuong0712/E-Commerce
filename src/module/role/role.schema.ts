// id          Int       @id @default(autoincrement())
//   name        String
//   description String    @default("")
//   createdAt   DateTime  @default(now())
//   updatedAt   DateTime  @updatedAt
//   deletedAt   DateTime?

import z from 'zod'

export const RoleSchema = z.object({
  id: z.int(),
  name: z.string().min(1),
  description: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullish()
})

export const CreateRoleSchema = RoleSchema.pick({ name: true, description: true })
export const UpdateRoleSchema = CreateRoleSchema.extend({ permissionIds: z.array(z.int()) })
