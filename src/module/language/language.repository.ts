import { SoftDeleteQueryStatusType } from '@common/dto/soft-delete-query.dto'
import { CreateLanguageBodyType, UpdateLanguageType } from '@module/language/language.dto'
import { Injectable } from '@nestjs/common'
import { PrismaService } from '@shared/service/prisma.service'

@Injectable()
export class LanguageRepository {
  constructor(private readonly prismaService: PrismaService) {}

  async createLanguge(data: CreateLanguageBodyType) {
    try {
      return await this.prismaService.language.create({ data: { id: data.id, name: data.name } })
    } catch {
      return null
    }
  }

  async updateLanguage(data: UpdateLanguageType) {
    try {
      return await this.prismaService.language.update({
        where: { id: data.languageId, deletedAt: null },
        data: { name: data.name }
      })
    } catch (err) {
      return null
    }
  }

  async deleteLanguage(languageId: string, hard: boolean) {
    try {
      if (hard) {
        return await this.prismaService.language.delete({ where: { id: languageId } })
      }
      return await this.prismaService.language.update({
        where: { id: languageId, deletedAt: null },
        data: { deletedAt: new Date() }
      })
    } catch {
      return null
    }
  }

  async findLanguageById(languageId: string) {
    return this.prismaService.language.findUnique({ where: { id: languageId } })
  }

  findAllLanguages(status: SoftDeleteQueryStatusType) {
    return this.prismaService.language.findMany({
      where: { deletedAt: status === 'all' ? undefined : status === 'active' ? null : { not: null } }
    })
  }

  async restoreLanguageById(languaeId: string) {
    try {
      return await this.prismaService.language.update({
        where: { id: languaeId, deletedAt: { not: null } },
        data: { deletedAt: null }
      })
    } catch {
      return null
    }
  }
}
