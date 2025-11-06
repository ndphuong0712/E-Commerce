import z from 'zod'

export const matchFields =
  (field1: string, field2: string, message: string) => (val: Record<string, any>, ctx: z.core.$RefinementCtx) => {
    if (val[field1] !== val[field2]) {
      ctx.addIssue({
        code: 'custom',
        path: [field2],
        message
      })
    }
  }

export const exclusiveFields =
  (field1: string, field2: string) => (val: Record<string, any>, ctx: z.core.$RefinementCtx) => {
    if (val[field1] && val[field2]) {
      ctx.addIssue({
        code: 'custom',
        path: [field1],
        message: `Only one verification code is required (either '${field1}' or '${field2}')`
      })
      ctx.addIssue({
        code: 'custom',
        path: [field2],
        message: `Only one verification code is required (either '${field1}' or '${field2}')`
      })
    } else if (!val[field1] && !val[field2]) {
      ctx.addIssue({
        code: 'custom',
        path: [field1],
        message: `A verification code is required (either '${field1}' or '${field2}')`
      })
      ctx.addIssue({
        code: 'custom',
        path: [field2],
        message: `A verification code is required (either '${field1}' or '${field2}')`
      })
    }
  }
