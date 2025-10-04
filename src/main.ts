import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { ConfigService } from '@nestjs/config'
import { Env } from './common/config/env.config'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  const configService = app.get(ConfigService<Env>)
  const port = configService.get('PORT') as number
  await app.listen(port, () => {
    console.log(`App run on port ${port}`)
  })
}
bootstrap()
