import 'server-only'

import nodemailer from 'nodemailer'

const DEFAULT_RECIPIENT = 'kailodgemv@gmail.com'
const DEFAULT_SMTP_HOST = 'smtp.gmail.com'
const DEFAULT_SMTP_PORT = 465

export type EmailDelivery =
  | { ok: true }
  | { ok: false; reason: 'not_configured' | 'delivery_failed' }

export async function sendWebsiteEmail({
  subject,
  text,
  replyTo,
}: {
  subject: string
  text: string
  replyTo?: string
}): Promise<EmailDelivery> {
  const user = process.env.SMTP_USER?.trim()
  const password = process.env.SMTP_PASSWORD?.replace(/\s/g, '')

  if (!user || !password) return { ok: false, reason: 'not_configured' }

  const host = process.env.SMTP_HOST?.trim() || DEFAULT_SMTP_HOST
  const configuredPort = Number.parseInt(process.env.SMTP_PORT?.trim() || '', 10)
  const port = Number.isInteger(configuredPort) && configuredPort > 0 ? configuredPort : DEFAULT_SMTP_PORT
  const secureSetting = process.env.SMTP_SECURE?.trim().toLowerCase()
  const secure = secureSetting === 'true' || (secureSetting !== 'false' && port === 465)
  const from = process.env.SMTP_FROM?.trim() || `Kai Lodge Website <${user}>`

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      requireTLS: !secure,
      auth: {
        user,
        pass: password,
      },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    })

    await transporter.sendMail({
      from,
      to: process.env.CONTACT_EMAIL_TO?.trim() || DEFAULT_RECIPIENT,
      subject,
      text,
      ...(replyTo ? { replyTo } : {}),
    })

    return { ok: true }
  } catch (error) {
    console.error('[kai-lodge] email delivery failed', error)
    return { ok: false, reason: 'delivery_failed' }
  }
}
