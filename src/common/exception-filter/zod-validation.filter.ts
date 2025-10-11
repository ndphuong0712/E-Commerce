import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common'
import { Response } from 'express'
import { ZodValidationException } from 'nestjs-zod'
import { ZodError } from 'zod'

@Catch(ZodValidationException)
export class ZodValidationFilter implements ExceptionFilter {
  catch(exception: ZodValidationException, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()
    const zodError = exception.getZodError() as ZodError
    const errorObj = zodError.issues.reduce((obj, issue) => {
      obj[issue.path.join('.')] = issue.message
      return obj
    }, {})
    response.status(422).json({ error: errorObj })
  }
}
