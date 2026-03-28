import { Env } from '@common/config/env.config'
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import mime from 'mime'

@Injectable()
export class S3Service {
  private readonly s3Client: S3Client

  constructor(private readonly configService: ConfigService<Env>) {
    this.s3Client = new S3Client({
      region: this.configService.get('AWS_S3_REGION'),
      credentials: {
        accessKeyId: this.configService.get('AWS_S3_ACCESSS_KEY') as string,
        secretAccessKey: this.configService.get('AWS_S3_SECRET_ACCESSS_KEY') as string
      }
    })
  }

  async createPresignedUrl(key: string, contentType: string) {
    const command = new PutObjectCommand({
      Bucket: this.configService.get('AWS_S3_BUCKET'),
      Key: key,
      ContentType: contentType
    })

    const url = await getSignedUrl(this.s3Client, command, {
      expiresIn: this.configService.get('PRESIGNED_URL_EXPIRES_IN_SECONDS')
    })
    return url
  }
}
