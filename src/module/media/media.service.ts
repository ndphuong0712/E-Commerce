import { S3Service } from '@shared/service/s3.service'
import { Injectable } from '@nestjs/common'
import generateRandomFileName from '@common/utils/generate-random-file-name'
import mime from 'mime'

@Injectable()
export class MediaService {
  constructor(private readonly s3Service: S3Service) {}

  async createPresignedUrl(fileName: string) {
    const key = `image/${generateRandomFileName(fileName)}`
    const type = mime.getType(fileName) ?? 'application/octet-stream'
    const presignedUrl = await this.s3Service.createPresignedUrl(key, type)
    const url = presignedUrl.split('?')[0]
    return { url, presignedUrl }
  }
}
