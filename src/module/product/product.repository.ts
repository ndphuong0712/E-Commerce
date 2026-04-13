import { PaginationQuery } from '@common/type/pagination.type'
import { CreateProduct, FindProductList, UpdateProduct } from '@module/product/product.type'
import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'
import { ProductOrderByWithRelationInput, ProductWhereInput } from 'prisma/generated/prisma/models'

@Injectable()
export class ProductRepository {
  constructor(private readonly prismaService: PrismaService) {}

  create(data: CreateProduct) {
    const { categories, skus, ...productData } = data
    return this.prismaService.product.create({
      data: {
        ...productData,
        updatedById: productData.createdById,
        categories: { connect: categories.map((item) => ({ id: item })) },
        skus: { createMany: { data: skus } }
      }
    })
  }

  update(id: number, data: UpdateProduct) {
    const { categories, ...productData } = data
    return this.prismaService.product.update({
      where: { id },
      data: {
        ...productData,
        categories: { set: categories.map((item) => ({ id: item })) }
      }
    })
  }

  delete(id: number, userId: number) {
    return this.prismaService.product.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        updatedById: userId,
        skus: { updateMany: { where: {}, data: { deletedAt: new Date() } } }
      }
    })
  }

  async findList(data: FindProductList & PaginationQuery) {
    const { limit, page, name, categories, minPrice, maxPrice, shopStatus, sortBy, ...findProductListData } = data
    const where: ProductWhereInput = findProductListData
    where.shop = { is: { deletedAt: null, status: shopStatus } }
    if (name) {
      where.name = { contains: name, mode: 'insensitive' }
    }
    if (categories.length > 0) {
      where.categories = { some: { id: { in: categories } } }
    }
    if (minPrice !== undefined) {
      where.basePrice = { gte: minPrice }
    }
    if (maxPrice !== undefined) {
      if (where.basePrice instanceof Object) {
        where.basePrice.lte = maxPrice
      }
      where.basePrice = { lte: maxPrice }
    }

    let orderBy: ProductOrderByWithRelationInput = { soldCount: 'desc' }
    if (sortBy === 'newest') orderBy = { createdAt: 'desc' }
    else if (sortBy === 'priceAsc') orderBy = { basePrice: 'asc' }
    else if (sortBy === 'priceDesc') orderBy = { basePrice: 'desc' }
    const [items, total] = await Promise.all([
      this.prismaService.product.findMany({ where, skip: (page - 1) * limit, take: limit, orderBy }),
      this.prismaService.product.count({ where })
    ])
    return { items, total }
  }

  findByIdWithDetails(id: number) {
    return this.prismaService.product.findUnique({
      where: { id },
      include: {
        skus: { where: { deletedAt: null } },
        categories: { where: { deletedAt: null } },
        brand: { where: { deletedAt: null } },
        shop: true
      }
    })
  }
  findById(id: number) {
    return this.prismaService.product.findUnique({ where: { id } })
  }
}
