import { CreateBrand, GetBrandList, UpdateBrand } from '@module/brand/brand.type'
import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'
import { Prisma } from 'prisma/generated/prisma/client'

@Injectable()
export class BrandRepository {
  constructor(private readonly prismaService: PrismaService) {}

  create(data: CreateBrand) {
    return this.prismaService.brand.create({ data })
  }

  update(id: number, data: UpdateBrand) {
    return this.prismaService.brand.update({ where: { id }, data })
  }

  async findList(query: GetBrandList) {
    const { page, limit, search } = query
    const where: Prisma.BrandWhereInput = {
      name: { contains: search, mode: 'insensitive' }
    }
    const [items, total] = await Promise.all([
      this.prismaService.brand.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit
      }),
      this.prismaService.brand.count({ where })
    ])
    return { items, total }
  }

  delete(id: number) {
    return this.prismaService.brand.softDelete(id)
  }
}
