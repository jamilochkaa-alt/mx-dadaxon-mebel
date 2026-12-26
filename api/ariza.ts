// Vercel serverless funksiya: saytdagi arizani Telegram botga yuboradi.
// Kerakli sozlamalar (Vercel → Settings → Environment Variables), kodga yozilmaydi:
//   TELEGRAM_BOT_TOKEN — @BotFather bergan token
//   TELEGRAM_CHAT_ID   — xabar boradigan chat raqami
declare const process: { env: Record<string, string | undefined> }

const javob = (status: number) => Response.json({ ok: status === 200 }, { status })

// Raqam probelsiz va davlat kodi bilan yoziladi (+998901234567): Telegramda bosilsa, qo'ng'iroq yoki mijozning akkaunti ochiladi
function raqam(tel: string) {
  const n = tel.replace(/\D/g, '').replace(/^00/, '')
  if (tel.startsWith('+')) return '+' + n
  if (n.length === 9) return '+998' + n
  if (n.length === 10 && /^[08]/.test(n)) return '+998' + n.slice(1) // 0 90 123 45 67
  if (n.length === 11 && n[0] === '8') return '+7' + n.slice(1) // Rossiya va Qozog'istonda 8 bilan yoziladi
  return '+' + n
}

export async function POST(request: Request): Promise<Response> {
  let d: Record<string, unknown>
  try {
    d = await request.json()
  } catch {
    return javob(400)
  }
  const olish = (k: string, max: number) => (typeof d?.[k] === 'string' ? (d[k] as string).trim().slice(0, max) : '')

  // Ko'rinmas maydon: odam to'ldirmaydi, spam-bot to'ldiradi. Unga "bo'ldi" deymiz.
  if (olish('sayt', 200)) return javob(200)

  const ism = olish('ism', 60)
  const tel = olish('tel', 30)
  const manzil = olish('manzil', 150)
  const zakaz = olish('zakaz', 3000)
  const raqamlar = tel.replace(/\D/g, '').length
  if (!ism || !manzil || !zakaz || raqamlar < 9 || raqamlar > 15) return javob(400)

  const token = process.env.TELEGRAM_BOT_TOKEN
  const chat = process.env.TELEGRAM_CHAT_ID
  if (!token || !chat) return javob(503)

  const vaqt = new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent', dateStyle: 'short', timeStyle: 'short' })
  const text = [
    `🆕 Saytdan yangi buyurtma, ${vaqt}`,
    `Ism: ${ism}`,
    `Telefon: ${raqam(tel)}`,
    `Manzil: ${manzil}`,
    `Kerak: ${zakaz}`,
  ].join('\n')

  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text }),
      signal: AbortSignal.timeout(8000),
    })
    // Telegram rad etsa sababi Vercel jurnalida ko'rinadi (javobda token bo'lmaydi)
    if (!r.ok) console.error('Telegram rad etdi:', r.status, await r.text())
    return javob(r.ok ? 200 : 502)
  } catch {
    return javob(502)
  }
}
