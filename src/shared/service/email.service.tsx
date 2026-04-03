import { ConfigService } from '@nestjs/config'
import { Injectable } from '@nestjs/common'
import { Resend } from 'resend'
import { Env } from '@common/config/env.config'
import OtpEmail from '@common/email-template/otp-email'
import { ERROR } from '@common/constant/error.constant'

@Injectable()
export class EmailService {
  private resend: Resend

  constructor(private readonly configService: ConfigService<Env>) {
    this.resend = new Resend(this.configService.get('RESEND_API_KEY'))
  }

  async sendOtp(email: string, code: string) {
    const { error } = await this.resend.emails.send({
      from: 'DOPU MAll <onboarding@resend.dev>',
      to: email,
      subject: 'Mã OTP',
      react: <OtpEmail code={code} />
    })
    if (error) {
      console.log(error)
      throw ERROR.EMAIL_SENDING_FAILED()
    }
  }

  async sendMemberInvite({
    email,
    token,
    shopName,
    roleName
  }: {
    email: string
    token: string
    shopName: string
    roleName: string
  }) {
    const { error } = await this.resend.emails.send({
      from: 'DOPU MAll <onboarding@resend.dev>',
      to: email,
      subject: `${shopName} invited you to become a ${roleName} member`,
      react: `Đường dẫn ? ${token}`
    })
    if (error) {
      console.log(error)
      throw ERROR.EMAIL_SENDING_FAILED()
    }
  }
}
