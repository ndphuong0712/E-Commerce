import { Module } from '@nestjs/common'
import { LanguageRepository } from '@module/language/language.repository'
import { LanguageService } from '@module/language/language.service'
import { LanguageController } from '@module/language/language.controller'

@Module({
  controllers: [LanguageController],
  providers: [LanguageService, LanguageRepository]
})
export class LanguageModule {}
