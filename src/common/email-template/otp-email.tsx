import { Html, Preview, Body, Container, Section, Heading, Text, Button, Hr, Img } from '@react-email/components'
import { CSSProperties } from 'react'

const OtpEmail = ({ code }: { code: string }) => {
  return (
    <Html>
      <Preview>Mã OTP: {code}</Preview>

      <Body style={main}>
        <Container style={container}>
          <Section style={{ textAlign: 'center' }}>
            <Img
              src='https://www.computerhope.com/jargon/g/gmail.png'
              width='60'
              height='60'
              alt='DOPU'
              style={{ margin: '0 auto' }}
            />
          </Section>

          <Heading style={heading}>Mã OTP</Heading>

          <Section style={otpBox}>
            <Text style={otpText}>{code}</Text>
          </Section>

          <Hr style={hr} />

          <Text style={footer}>Nguyen Dong Phuong</Text>
        </Container>
      </Body>
    </Html>
  )
}

// ==================== STYLE ====================

const main: CSSProperties = {
  backgroundColor: '#f6f9fc',
  fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
  padding: '20px 0'
}

const container: CSSProperties = {
  backgroundColor: '#ffffff',
  borderRadius: '12px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
  margin: '0 auto',
  padding: '40px 32px',
  maxWidth: '500px'
}

const heading: CSSProperties = {
  color: '#1d1d1f',
  fontSize: '24px',
  fontWeight: 'bold',
  textAlign: 'center',
  margin: '20px 0'
}

const otpBox: CSSProperties = {
  backgroundColor: '#f3f4f6',
  borderRadius: '8px',
  margin: '20px auto',
  maxWidth: '200px'
}

const otpText: CSSProperties = {
  color: '#1f2937',
  fontSize: '28px',
  fontWeight: 'bold',
  letterSpacing: '6px',
  textAlign: 'center'
}

const hr: CSSProperties = {
  borderColor: '#e5e7eb',
  margin: '24px 0'
}

const footer: CSSProperties = {
  color: '#9ca3af',
  fontSize: '13px',
  lineHeight: '1.5',
  textAlign: 'center'
}

export default OtpEmail
