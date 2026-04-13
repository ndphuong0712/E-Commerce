import { ERROR } from '@common/constant/error.constant'
import { ForeignKeyConstraintError } from '@common/error/foreign-key-constraint.error'
import { PaginationQuery } from '@common/type/pagination.type'
import { ProductRepository } from '@module/product/product.repository'
import {
  CreateProductInput,
  FindProductList,
  FindProductListInput,
  UpdateProductInput
} from '@module/product/product.type'
import { SkuService } from '@module/sku/sku.service'
import { CreateSku, SkuInput } from '@module/sku/sku.type'
import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class ProductService {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly prismaService: PrismaService,
    private readonly skuService: SkuService
  ) {}

  async create(actorId: number, shopId: number, input: CreateProductInput) {
    const inStock = input.skus.some((item) => item.stock > 0)
    const product = await this.productRepository.create({ ...input, createdById: actorId, shopId, inStock })
    if (!product) throw ERROR.CREATE_PRODUCT_ERROR()
    return product
  }

  async update(productId: number, actorId: number, shopId: number, input: UpdateProductInput) {
    const { skus: skuInputs, ...updateProductData } = input
    const inStock = skuInputs.some((item) => item.stock > 0)
    const product = await this.productRepository.findByIdWithDetails(productId)
    if (!product) throw ERROR.PRODUCT_NOT_FOUND()
    if (product.shopId !== shopId) throw ERROR.PRODUCT_FORBIDDEN()
    const skusToUpdate: (SkuInput & { id: number })[] = []
    const skusToDelete: number[] = []
    product.skus.forEach((sku) => {
      const index = skuInputs.findIndex((skuInput) => skuInput.value === sku.value)
      if (index !== -1) {
        skusToUpdate.push({ ...skuInputs[index], id: sku.id })
      } else {
        skusToDelete.push(sku.id)
      }
    })
    let skusToCreate = skuInputs
      .filter((sku) => !product.skus.some((item) => item.value === sku.value))
      .map((sku: any) => {
        sku.productId = productId
        return sku
      })
    const [updatedProduct] = await this.prismaService.client.$transaction([
      this.productRepository.update(productId, { ...updateProductData, inStock, updatedById: actorId }),
      ...skusToUpdate.map(({ id, ...data }) => this.skuService.update(id, data)),
      this.skuService.deleteMany(skusToDelete),
      this.skuService.createMany(skusToCreate)
    ])
    if (!updatedProduct) throw ERROR.UPDATED_PRODUCT_ERROR()
    return updatedProduct
  }

  async delete(productId: number, actorId: number, shopId: number) {
    const product = await this.productRepository.findById(productId)
    if (!product) throw ERROR.PRODUCT_NOT_FOUND()
    if (product.shopId !== shopId) throw ERROR.PRODUCT_FORBIDDEN()
    const deletedProduct = await this.productRepository.delete(productId, actorId)
    if (!deletedProduct) throw ERROR.PRODUCT_NOT_FOUND()
    return deletedProduct
  }

  async getById(productId: number, shopId: number | undefined, role: string) {
    const product = await this.productRepository.findByIdWithDetails(productId)
    if (!product) throw ERROR.PRODUCT_NOT_FOUND()
    if (role === 'admin') {
      return product
    }
    if (role === 'shop') {
      if (product.shopId !== shopId) {
        throw ERROR.PRODUCT_FORBIDDEN()
      }
      return product
    }
    if (product.status === 'DRAFT') {
      throw ERROR.PRODUCT_NOT_FOUND()
    }
    return product
  }

  async getList(shopId: number | undefined, role: string, input: FindProductListInput) {
    const { inStock, shopId: shopIdInput, status, ...queryInput } = input
    const query: FindProductList & PaginationQuery = queryInput
    if (role === 'admin') {
      query.inStock = inStock
      query.shopId = shopIdInput
      query.status = status
    } else if (role === 'shop') {
      query.inStock = inStock
      query.shopId = shopId
      query.status = status
    } else {
      query.inStock = true
      query.shopId = shopIdInput
      query.status = 'ACTIVE'
    }
    return this.productRepository.findList(query)
  }
}
