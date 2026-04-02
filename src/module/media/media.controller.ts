import { Body, Controller, Post } from '@nestjs/common'
import { MediaService } from './media.service'
import { CreatePresignedUrlDto } from './media.dto'
import customResponse from '@common/utils/custom-response'
import EnableGuards from '@common/decorator/enable-guards.decorator'

@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('create-presigned-url')
  @EnableGuards(['AccessToken'])
  async createPresignedUrl(@Body() body: CreatePresignedUrlDto) {
    const result = await this.mediaService.createPresignedUrl(body.fileName)
    return customResponse(result)
  }
}
