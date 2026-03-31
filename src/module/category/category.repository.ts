import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'
import { CreateCategory, UpdateCategory, GetAllCategoriesQuery } from './category.type'
import { Tx } from '@common/type/prisma.type'

@Injectable()
export class CategoryRepository {
  constructor(private readonly prismaService: PrismaService) {}

  create(data: CreateCategory) {
    return this.prismaService.category.create({ data })
  }

  update(id: number, data: UpdateCategory) {
    return this.prismaService.category.update({
      where: { id },
      data,
      include: { childrenCategory: { where: { deletedAt: null } }, parentCategory: true }
    })
  }

  delete(id: number) {
    return this.prismaService.category.softDelete(id)
  }

  findById(id: number) {
    return this.prismaService.category.findUnique({
      where: { id },
      include: { childrenCategory: { where: { deletedAt: null } }, parentCategory: true }
    })
  }

  findAll(query: GetAllCategoriesQuery) {
    const { parentCategoryId } = query
    return this.prismaService.category.findMany({
      where: {
        parentCategoryId: parentCategoryId
      }
    })
  }
}
