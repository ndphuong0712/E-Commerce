import { ERROR } from '@common/constant/error.constant'
import { DuplicateError } from '@common/error/duplicate.error'
import { ForeignKeyConstraintError } from '@common/error/foreign-key-constraint.error'
import { Injectable } from '@nestjs/common'
import { CategoryRepository } from '@module/category/category.repository'
import { CreateCategory, UpdateCategory, GetAllCategoriesQuery } from '@module/category/category.type'

@Injectable()
export class CategoryService {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  async create(input: CreateCategory) {
    try {
      if (input.parentCategoryId) {
        await this.validateParentCategory(input.parentCategoryId)
      }
      return await this.categoryRepository.create(input)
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

  async update(id: number, input: UpdateCategory) {
    try {
      if (input.parentCategoryId) {
        await this.validateParentCategory(input.parentCategoryId)
        const category = await this.categoryRepository.findById(id)
        if (!category) {
          throw ERROR.CATEGORY_NOT_FOUND()
        }
        if (category.childrenCategory.length > 0) {
          throw ERROR.INVALID_PARENT_CATEGORY()
        }
      }
      const updatedCategory = await this.categoryRepository.update(id, input)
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
