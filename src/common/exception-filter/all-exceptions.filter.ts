import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common'
import { Response } from 'express'

@Catch()
export class AllExceptionsFilter<T> implements ExceptionFilter {
  catch(exception: T, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>()
    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus()
      return response.status(statusCode).json(exception.getResponse())
    }
    console.log('>>>>>>>>>>>>>>>>>>>> Error:', exception)
    response.status(500).json({ error: 'Internal server error' })
  }
}
