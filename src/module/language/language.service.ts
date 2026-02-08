import { SoftDeleteQueryStatusType } from '@common/dto/soft-delete-query.dto'
import { CreateLanguageBodyType, UpdateLanguageType } from '@module/language/language.dto'
import { LanguageRepository } from '@module/language/language.repository'
import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common'

@Injectable()
export class LanguageService {
  constructor(private readonly languageRepository: LanguageRepository) {}

  async createLanguage(body: CreateLanguageBodyType) {
    const language = await this.languageRepository.createLanguge(body)
    if (!language) {
      throw new UnprocessableEntityException({ error: { id: 'Id already exists' } })
    }
    return language
  }

  async updateLanguage(data: UpdateLanguageType) {
    const language = await this.languageRepository.updateLanguage(data)
    if (!language) {
      throw new NotFoundException({ error: 'Language not found' })
    }
    return language
  }

  async deleteLanguage(languageId: string, hard: boolean) {
    const language = await this.languageRepository.deleteLanguage(languageId, hard)
    if (!language) {
      throw new NotFoundException({ error: 'Language not found' })
    }
    return language
  }

  async getLanguage(languageId: string) {
    const language = await this.languageRepository.findLanguageById(languageId)
    if (!language) {
      throw new NotFoundException({ error: 'Language not found' })
    }
    return language
  }

  getAllLanguages(status: SoftDeleteQueryStatusType) {
    return this.languageRepository.findAllLanguages(status)
  }

  async restoreLanguage(languageId: string) {
    const language = await this.languageRepository.restoreLanguageById(languageId)
    if (!language) {
      throw new NotFoundException({ error: 'Language not found' })
    }
    return language
  }
}
