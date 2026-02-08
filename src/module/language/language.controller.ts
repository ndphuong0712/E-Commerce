import EnableGuards from '@common/decorator/enable-guards.decorator'
import { SoftDeleteQueryDto } from '@common/dto/soft-delete-query.dto'
import customResponse from '@common/utils/custom-response'
import {
  CreateLanguageBodyDto,
  DeleteLanguageParamDto,
  DeleteLanguageQueryDto,
  GetLanguageParamDto,
  RestoreLanguageParamDto,
  UpdateLanguageBodyDto,
  UpdateLanguageParamDto
} from '@module/language/language.dto'
import { LanguageService } from '@module/language/language.service'
import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common'

@Controller('languages')
export class LanguageController {
  constructor(private readonly languageService: LanguageService) {}

  @EnableGuards(['BearerToken'], { roles: ['ADMIN'] })
  @Post()
  async createLanguage(@Body() body: CreateLanguageBodyDto) {
    const data = await this.languageService.createLanguage(body)
    return customResponse(data)
  }

  @EnableGuards(['BearerToken'], { roles: ['ADMIN'] })
  @Put(':languageId')
  async updateLanguage(@Param() param: UpdateLanguageParamDto, @Body() body: UpdateLanguageBodyDto) {
    const data = await this.languageService.updateLanguage({ languageId: param.languageId, name: body.name })
    return customResponse(data)
  }

  @EnableGuards(['BearerToken'], { roles: ['ADMIN'] })
  @Delete(':languageId')
  async deleteLanguage(@Param() param: DeleteLanguageParamDto, @Query() query: DeleteLanguageQueryDto) {
    const data = await this.languageService.deleteLanguage(param.languageId, query.hard)
    return customResponse(data)
  }

  @EnableGuards(['BearerToken'], { roles: ['ADMIN'] })
  @Get(':languageId')
  async getLanguage(@Param() param: GetLanguageParamDto) {
    const data = await this.languageService.getLanguage(param.languageId)
    return customResponse(data)
  }

  @EnableGuards(['BearerToken'], { roles: ['ADMIN'] })
  @Get()
  async getAllLanguages(@Query() query: SoftDeleteQueryDto) {
    const data = await this.languageService.getAllLanguages(query.status)
    return customResponse(data)
  }

  @EnableGuards(['BearerToken'], { roles: ['ADMIN'] })
  @Put(':languageId/restore')
  async restoreLanguage(@Param() param: RestoreLanguageParamDto) {
    const data = await this.languageService.restoreLanguage(param.languageId)
    return customResponse(data)
  }
}
