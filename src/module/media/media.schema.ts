import { z } from 'zod'

export const CreatePresignedUrlSchema = z.object({
  fileName: z.string()
})
