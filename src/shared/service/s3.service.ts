import { Env } from '@common/config/env.config'
import { PutObjectCommand, S3 } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'

@Injectable()
export class S3Service {
  private readonly s3: S3

  constructor(private readonly configService: ConfigService<Env>) {
    this.s3 = new S3({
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

    const url = await getSignedUrl(this.s3, command, {
      expiresIn: this.configService.get('PRESIGNED_URL_EXPIRES_IN_SECONDS')
    })
    return url
  }

  delete(key: string) {
    return this.s3.deleteObject({
      Bucket: this.configService.get('AWS_S3_BUCKET'),
      Key: key
    })
  }
}
