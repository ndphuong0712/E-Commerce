import { Injectable, OnModuleInit } from '@nestjs/common'
import { PrismaClient } from 'prisma/generated/prisma'

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor() {
    super({ log: ['info', 'query', 'error', 'warn'] })
  }

  async onModuleInit() {
    await this.$connect()
  }
}
