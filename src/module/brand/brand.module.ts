import { BrandController } from '@module/brand/brand.controller'
import { BrandRepository } from '@module/brand/brand.repository'
import { BrandService } from '@module/brand/brand.service'
import { Module } from '@nestjs/common'

@Module({
  controllers: [BrandController],
  providers: [BrandService, BrandRepository],
  exports: [BrandService]
})
export class BrandModule {}
