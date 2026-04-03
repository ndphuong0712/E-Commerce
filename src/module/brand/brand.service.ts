import { ERROR } from '@common/constant/error.constant'
import { DuplicateError } from '@common/error/duplicate.error'
import { BrandRepository } from '@module/brand/brand.repository'
import { CreateBrand, GetBrandList, UpdateBrand } from '@module/brand/brand.type'
import { Injectable } from '@nestjs/common'

@Injectable()
export class BrandService {
  constructor(private readonly brandRepository: BrandRepository) {}

  async create(input: CreateBrand) {
    try {
      return await this.brandRepository.create(input)
    } catch (err) {
      if (err instanceof DuplicateError) {
        throw ERROR.NAME_ALREADY_EXISTS()
      }
      throw err
    }
  }

  async update(id: number, input: UpdateBrand) {
    try {
      const brand = await this.brandRepository.update(id, input)
      if (!brand) throw ERROR.BRAND_NOT_FOUND()
      return brand
    } catch (err) {
      if (err instanceof DuplicateError) {
        throw ERROR.NAME_ALREADY_EXISTS()
      }
      throw err
    }
  }

  async delete(id: number) {
    const brand = await this.brandRepository.delete(id)
    if (!brand) throw ERROR.BRAND_NOT_FOUND()
    return brand
  }

  async findList(query: GetBrandList) {
    return this.brandRepository.findList(query)
  }
}
