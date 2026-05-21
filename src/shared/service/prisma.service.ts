import { Env } from '@common/config/env.config'
import { ERROR } from '@common/constant/error.constant'
import { OPERATIONS_WITH_WHERE } from '@common/constant/prisma.constant'
import { DuplicateError } from '@common/error/duplicate.error'
import { ForeignKeyConstraintError } from '@common/error/foreign-key-constraint.error'
import { PrismaType } from '@common/type/prisma.type'
import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PrismaPg } from '@prisma/adapter-pg'
import fs from 'fs'
import path from 'path'
import { PrismaClient } from 'prisma/generated/prisma/client'

const getSoftDeleteModels = () => {
  const prismaSchemaFilePath = path.resolve('prisma', 'schema.prisma')
  const schema = fs.readFileSync(prismaSchemaFilePath, 'utf8')
  const models = schema.split('model ').slice(1)
  const result = models
    .map((model) => {
      const modelName = model.trim().split(' ')[0]
      if (model.includes('deletedAt')) return modelName
      return undefined
    })
    .filter((item) => item !== undefined)
  return result
}

export const createPrisma = (connectionString: string) => {
  const softDeleteModels = getSoftDeleteModels()
  const adapter = new PrismaPg({ connectionString })
  return new PrismaClient({ adapter, log: ['info', 'query', 'error', 'warn'] }).$extends({
    model: {
      $allModels: {
        softDelete(this: any, id: number) {
          const model = this.name
          if (!softDeleteModels.includes(model)) {
            throw ERROR.MODEL_SOFT_DELETE_MISSING(model)
          }
          return this.update({
            where: { id },
            data: { deletedAt: new Date() },
            omit: model === 'User' ? { password: true, totpSecret: true } : {}
          })
        }
      }
    },
    query: {
      $allModels: {
        async $allOperations({ model, query, args, operation }) {
          try {
            const newArgs: any = args
            if (OPERATIONS_WITH_WHERE.includes(operation) && softDeleteModels.includes(model)) {
              newArgs.where = { deletedAt: null, ...newArgs.where }
            }
            return await query(newArgs)
          } catch (err: any) {
            if (err.code === 'P2025') return null
            if (err.code === 'P2002') throw new DuplicateError()
            if (err.code === 'P2003') throw new ForeignKeyConstraintError()
            throw err
          }
        }
      }
    }
  })
}

@Injectable()
export class PrismaService {
  client: PrismaType

  constructor(private readonly configService: ConfigService<Env>) {
    this.client = createPrisma(configService.get('DATABASE_URL')!)
  }

  get user() {
    return this.client.user
  }

  get device() {
    return this.client.device
  }

  get refreshToken() {
    return this.client.refreshToken
  }

  get verificationCode() {
    return this.client.verificationCode
  }

  get permission() {
    return this.client.permission
  }

  get role() {
    return this.client.role
  }

  get brand() {
    return this.client.brand
  }

  get category() {
    return this.client.category
  }

  get shopRole() {
    return this.client.shopRole
  }

  get shopMember() {
    return this.client.shopMember
  }

  get shop() {
    return this.client.shop
  }

  get product() {
    return this.client.product
  }

  get sku() {
    return this.client.sKU
  }

  get cartItem() {
    return this.client.cartItem
  }

  get order() {
    return this.client.order
  }

  get orderItem() {
    return this.client.orderItem
  }

  get payment() {
    return this.client.payment
  }
}
