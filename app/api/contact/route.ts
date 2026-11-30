import { NextRequest, NextResponse } from 'next/server'

import { getFilesError } from '@/utils/upload'

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID

// Optional fields: label in the Telegram message, keyed by request field
const OPTIONAL_FIELDS = {
  callTime: 'Коли зателефонувати',
  pileType: 'Тип палі',
  pileCount: 'Кількість паль',
  diameter: 'Діаметр, мм',
  depth: 'Глибина, м',
  comment: 'Коментар',
}

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// JSON (call-back form) or multipart/form-data (calculation form, may carry `files`)
const readRequest = async (req: NextRequest) => {
  if (!req.headers.get('content-type')?.includes('multipart/form-data')) {
    return { body: await req.json(), files: [] as File[] }
  }

  const formData = await req.formData()
  const body: Record<string, string> = {}
  const files: File[] = []

  formData.forEach((value, key) => {
    if (typeof value === 'string') body[key] = value
    else if (key === 'files' && value.size > 0) files.push(value)
  })

  return { body, files }
}

const telegramApi = (method: string) =>
  `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/${method}`

export async function POST(req: NextRequest) {
  try {
    const { body, files } = await readRequest(req)

    const { name, phone, type } = body

    if (!name || !phone) {
      return NextResponse.json({ success: false, message: 'Missing fields' }, { status: 400 })
    }

    const filesError = getFilesError(files)
    if (filesError) {
      return NextResponse.json({ success: false, message: filesError }, { status: 400 })
    }

    const extraLines = Object.entries(OPTIONAL_FIELDS)
      .map(([field, label]) => {
        const value = String(body[field] ?? '')
          .trim()
          .slice(0, 1000)
        return value ? `<b>${label}:</b> ${escapeHtml(value)}` : ''
      })
      .filter(Boolean)
      .join('\n')

    const title = type === 'calculation' ? 'Розрахунок вартості' : 'Замовлення дзвінка'

    const message = `
        <b>Нова заявка! ${title}</b>
        <b>Ім'я:</b> ${name}
        <b>Телефон:</b> ${phone}
${extraLines}${files.length ? `\n<b>Файли:</b> ${files.length} (нижче)` : ''}
    `

    // Local testing: CONTACT_DRY_RUN=1 npm run dev logs the lead instead of sending it
    if (process.env.CONTACT_DRY_RUN === '1' && process.env.NODE_ENV !== 'production') {
      console.log('[CONTACT_DRY_RUN] Telegram message not sent:', message)
      files.forEach((file) => console.log('[CONTACT_DRY_RUN] File:', file.name, file.size))
      return NextResponse.json({ success: true })
    }

    const telegramResponse = await fetch(telegramApi('sendMessage'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: message,
        parse_mode: 'HTML',
      }),
    })

    if (!telegramResponse.ok) {
      throw new Error('Telegram API error')
    }

    if (files.length) {
      const { result } = await telegramResponse.json()
      await sendFiles(files, result.message_id)
    }

    return NextResponse.json({
      success: true,
    })
  } catch (error) {
    console.error(error)

    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    )
  }
}

// Files go as replies to the lead message. The lead itself is already delivered, so a failed
// file doesn't fail the request (the visitor would resend a duplicate); the chat gets a note instead.
async function sendFiles(files: File[], messageId: number) {
  const failed: string[] = []

  for (const file of files) {
    try {
      const form = new FormData()
      form.append('chat_id', String(TELEGRAM_CHAT_ID))
      form.append('reply_parameters', JSON.stringify({ message_id: messageId }))
      form.append('document', file, file.name)

      const response = await fetch(telegramApi('sendDocument'), { method: 'POST', body: form })
      if (!response.ok) throw new Error(`Telegram sendDocument error: ${await response.text()}`)
    } catch (error) {
      console.error(error)
      failed.push(file.name)
    }
  }

  if (!failed.length) return

  await fetch(telegramApi('sendMessage'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: TELEGRAM_CHAT_ID,
      text: `⚠️ Не вдалося передати файли: ${failed.join(', ')}. Попросіть клієнта надіслати їх іншим способом.`,
      reply_parameters: { message_id: messageId },
    }),
  }).catch(console.error)
}
