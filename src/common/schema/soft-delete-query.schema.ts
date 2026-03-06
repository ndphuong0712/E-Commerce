import z from 'zod'

export const SoftDeleteQuerySchema = z.object({
  status: z.enum(['all', 'active', 'deleted']).default('active').catch('active')
})
