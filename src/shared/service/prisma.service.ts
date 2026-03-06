import { Env } from '@common/config/env.config'
import { Injectable, OnModuleInit } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from 'prisma/generated/prisma/client'

@Injectable()
export class PrismaService extends PrismaClient {
  constructor(private readonly configService: ConfigService<Env>) {
    const adapter = new PrismaPg({ connectionString: configService.get('DATABASE_URL') })
    super({ adapter, log: ['info', 'query', 'error', 'warn'] })
  }
}
