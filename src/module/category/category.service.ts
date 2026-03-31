import { ERROR } from '@common/constant/error.constant'
import { DuplicateError } from '@common/error/duplicate.error'
import { ForeignKeyConstraintError } from '@common/error/foreign-key-constraint.error'
import { Injectable } from '@nestjs/common'
import { CategoryRepository } from './category.repository'
import { CreateCategory, UpdateCategory, GetAllCategoriesQuery } from './category.type'
import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class CategoryService {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  async create(data: CreateCategory) {
    try {
      if (data.parentCategoryId) {
        await this.validateParentCategory(data.parentCategoryId)
      }
      return await this.categoryRepository.create(data)
    } catch (err) {
      if (err instanceof DuplicateError) {
        throw ERROR.NAME_ALREADY_EXISTS()
      }
      if (err instanceof ForeignKeyConstraintError) {
        throw ERROR.INVALID_PARENT_CATEGORY()
      }
      throw err
    }
  }

  async update(id: number, data: UpdateCategory) {
    try {
      if (data.parentCategoryId) {
        await this.validateParentCategory(data.parentCategoryId)
        const category = await this.categoryRepository.findById(id)
        if (!category) {
          throw ERROR.CATEGORY_NOT_FOUND()
        }
        if (category.childrenCategory.length > 0) {
          throw ERROR.INVALID_PARENT_CATEGORY()
        }
      }
      const updatedCategory = await this.categoryRepository.update(id, data)
      if (!updatedCategory) throw ERROR.CATEGORY_NOT_FOUND()
      return updatedCategory
    } catch (err) {
      if (err instanceof DuplicateError) {
        throw ERROR.NAME_ALREADY_EXISTS()
      }
      if (err instanceof ForeignKeyConstraintError) {
        throw ERROR.INVALID_PARENT_CATEGORY()
      }
      throw err
    }
  }

  async delete(id: number) {
    const category = await this.categoryRepository.delete(id)
    if (!category) throw ERROR.CATEGORY_NOT_FOUND()
    return category
  }

  async findById(id: number) {
    const category = await this.categoryRepository.findById(id)
    if (!category) throw ERROR.CATEGORY_NOT_FOUND()
    return category
  }

  async findAll(query: GetAllCategoriesQuery) {
    if (query.parentCategoryId) {
      const parent = await this.categoryRepository.findById(query.parentCategoryId)
      if (!parent) throw ERROR.CATEGORY_NOT_FOUND()
    }
    return this.categoryRepository.findAll(query)
  }

  private async validateParentCategory(parentCategoryId: number) {
    const parent = await this.categoryRepository.findById(parentCategoryId)
    if (!parent || parent.parentCategoryId !== null) {
      throw ERROR.INVALID_PARENT_CATEGORY()
    }
  }
}
