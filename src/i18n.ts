import { createContext, useContext } from 'react'

export const tillar = ['uz', 'ru', 'en'] as const
export type Til = (typeof tillar)[number]

const uz = {
  meta: 'MX DADAXON MEBEL: 19 yillik tajriba. Buyurtma asosida mebel. Toshkent, Chilonzor.',
  tilTanlash: 'Tilni tanlash',
  menyu: { katalog: 'Katalog', buyurtma: 'Buyurtmaga', jarayon: 'Qanday ishlaymiz', boglanish: 'Bog‘lanish' },
  hero: {
    boshi: 'Uyingizga mos,',
    urgu: 'o‘lchamingizga aniq',
    oxiri: 'mebel',
    matn: '19 yillik tajriba bilan oshxona, yotoqxona, mehmonxona, bolalar xonasi, dahliz va ofis mebellarini buyurtma asosida yasaymiz.',
    buyurtma: 'Buyurtma berish',
    katalog: 'Katalogni ko‘rish',
  },
  katalog: 'Katalog',
  katalogIzoh: 'Rasmlar namuna uchun. Xohlagan mebelingiz rasmini yuboring, o‘lchamingizga moslab yasab beramiz.',
  barchasi: 'Barchasi',
  toifa: {
    Oshxona: 'Oshxona',
    Yotoqxona: 'Yotoqxona',
    Mehmonxona: 'Mehmonxona',
    'Bolalar xonasi': 'Bolalar xonasi',
    Dahliz: 'Dahliz',
    Ofis: 'Ofis',
  },
  zakaz: {
    sarlavha: 'Buyurtmaga ham yasaymiz',
    matn: 'Katalogda yo‘q narsa kerakmi? O‘lchamingiz, rasmingiz yoki g‘oyangizni yuboring, shunga qarab yasab beramiz. Materiallarimiz: LDSP, LMDF va akril. Chet el fuqarolariga ham xizmat ko‘rsatamiz.',
    tugma: 'G‘oyangizni yuboring',
  },
  material: {
    sarlavha: 'Materiallar va uskunalar',
    royxat: [
      { nom: 'LDSP', matn: 'Laminatlangan DSP: mustahkam va amaliy material.' },
      { nom: 'LMDF', matn: 'Laminatlangan MDF: zich va silliq material.' },
      { nom: 'Akril', matn: 'Yaltiroq, silliq fasadlar uchun.' },
      { nom: 'PVX kromka', matn: 'Qirralar PVX kromka bilan yopiladi.' },
    ],
    uskuna: 'Nemis uskunalari',
    uskunaMatn: 'Barcha uskunalarimiz Germaniyaniki.',
  },
  jarayon: 'Qanday ishlaymiz',
  qadamlar: [
    { nom: 'Murojaat', matn: 'Telefon yoki Telegram orqali nima kerakligini aytasiz.' },
    { nom: 'O‘lchov va dizayn', matn: 'O‘lchamlarni olib, material va ko‘rinishni kelishamiz.' },
    { nom: 'Ishlab chiqarish', matn: 'Kelishilgan loyiha bo‘yicha mebelingizni sifatli qilib yasaymiz.' },
    { nom: 'Yetkazib o‘rnatish', matn: 'Tayyor mebelni olib borib, joyiga o‘rnatamiz.' },
  ],
  forma: {
    sarlavha: 'Ariza qoldiring',
    xabar: 'Saytdan yangi ariza',
    ism: 'Ismingiz',
    tel: 'Telefon raqamingiz',
    telXato: 'Raqamni to‘liq yozing, masalan +998 90 123 45 67',
    manzil: 'Manzilingiz',
    xarita: 'Xaritada',
    joylashuv: 'Joylashuvimni qo‘shish',
    qidirilmoqda: 'Aniqlanmoqda…',
    joyOlindi: 'Joylashuv qo‘shildi',
    joyXato: 'Joylashuv aniqlanmadi, manzilni yozib qoldiring',
    zakaz: 'Qanday mebel kerak?',
    zakazNamuna: 'Masalan: oshxona mebeli, 3 metr, oq rangda',
    yuborish: 'Telegram orqali yuborish',
    izoh: 'Telegram ochiladi. Ariza yetib borishi uchun u yerda «Yuborish» tugmasini bosing.',
    tayyor: 'Xabar tayyor. Telegram ochilmagan bo‘lsa:',
    ochish: 'Telegramni ochish',
  },
  aloqa: {
    sarlavha: 'Buyurtma bermoqchimisiz?',
    matn: 'Qo‘ng‘iroq qiling, maslahat beramiz.',
    qongiroq: 'Qo‘ng‘iroq qilish',
    telegram: 'Telegram kanal',
    manzil: 'Toshkent sh., Chilonzor-9',
  },
}

const ru: typeof uz = {
  meta: 'MX DADAXON MEBEL: 19 лет опыта. Мебель на заказ. Ташкент, Чиланзар.',
  tilTanlash: 'Выбор языка',
  menyu: { katalog: 'Каталог', buyurtma: 'На заказ', jarayon: 'Как мы работаем', boglanish: 'Контакты' },
  hero: {
    boshi: 'Мебель для вашего дома,',
    urgu: 'точно по вашим',
    oxiri: 'размерам',
    matn: 'Опыт 19 лет. Изготавливаем на заказ мебель для кухни, спальни, гостиной, детской, прихожей и офиса.',
    buyurtma: 'Сделать заказ',
    katalog: 'Смотреть каталог',
  },
  katalog: 'Каталог',
  katalogIzoh: 'Фото приведены для примера. Пришлите фото мебели, которую хотите, и мы сделаем её по вашим размерам.',
  barchasi: 'Всё',
  toifa: {
    Oshxona: 'Кухня',
    Yotoqxona: 'Спальня',
    Mehmonxona: 'Гостиная',
    'Bolalar xonasi': 'Детская',
    Dahliz: 'Прихожая',
    Ofis: 'Офис',
  },
  zakaz: {
    sarlavha: 'Изготавливаем и на заказ',
    matn: 'Нужно то, чего нет в каталоге? Пришлите размеры, фото или идею, и мы сделаем по ним. Наши материалы: ЛДСП, ЛМДФ и акрил. Обслуживаем и иностранных граждан.',
    tugma: 'Прислать идею',
  },
  material: {
    sarlavha: 'Материалы и оборудование',
    royxat: [
      { nom: 'ЛДСП', matn: 'Ламинированная ДСП: прочный и практичный материал.' },
      { nom: 'ЛМДФ', matn: 'Ламинированный МДФ: плотный и гладкий материал.' },
      { nom: 'Акрил', matn: 'Для глянцевых гладких фасадов.' },
      { nom: 'Кромка ПВХ', matn: 'Торцы закрываем кромкой ПВХ.' },
    ],
    uskuna: 'Немецкое оборудование',
    uskunaMatn: 'Всё наше оборудование из Германии.',
  },
  jarayon: 'Как мы работаем',
  qadamlar: [
    { nom: 'Обращение', matn: 'Расскажите по телефону или в Telegram, что вам нужно.' },
    { nom: 'Замер и дизайн', matn: 'Снимаем размеры, согласуем материал и внешний вид.' },
    { nom: 'Изготовление', matn: 'Качественно делаем мебель по согласованному проекту.' },
    { nom: 'Доставка и монтаж', matn: 'Привозим готовую мебель и устанавливаем на место.' },
  ],
  forma: {
    sarlavha: 'Оставьте заявку',
    xabar: 'Новая заявка с сайта',
    ism: 'Ваше имя',
    tel: 'Номер телефона',
    telXato: 'Введите номер полностью, например +998 90 123 45 67',
    manzil: 'Ваш адрес',
    xarita: 'На карте',
    joylashuv: 'Добавить мою геолокацию',
    qidirilmoqda: 'Определяем…',
    joyOlindi: 'Геолокация добавлена',
    joyXato: 'Не удалось определить место, впишите адрес',
    zakaz: 'Какая мебель нужна?',
    zakazNamuna: 'Например: кухня, 3 метра, белого цвета',
    yuborish: 'Отправить через Telegram',
    izoh: 'Откроется Telegram. Чтобы заявка дошла, нажмите там «Отправить».',
    tayyor: 'Сообщение готово. Если Telegram не открылся:',
    ochish: 'Открыть Telegram',
  },
  aloqa: {
    sarlavha: 'Хотите сделать заказ?',
    matn: 'Позвоните, мы проконсультируем.',
    qongiroq: 'Позвонить',
    telegram: 'Telegram-канал',
    manzil: 'г. Ташкент, Чиланзар-9',
  },
}

const en: typeof uz = {
  meta: 'MX DADAXON MEBEL: 19 years of experience. Custom-made furniture. Tashkent, Chilanzar.',
  tilTanlash: 'Choose language',
  menyu: { katalog: 'Catalogue', buyurtma: 'Custom', jarayon: 'How we work', boglanish: 'Contact' },
  hero: {
    boshi: 'Furniture for your home,',
    urgu: 'made to your exact',
    oxiri: 'size',
    matn: 'With 19 years of experience, we make custom furniture for kitchens, bedrooms, living rooms, kids’ rooms, hallways and offices.',
    buyurtma: 'Place an order',
    katalog: 'View catalogue',
  },
  katalog: 'Catalogue',
  katalogIzoh: 'Photos are examples. Send us a picture of the furniture you want and we will make it to your size.',
  barchasi: 'All',
  toifa: {
    Oshxona: 'Kitchen',
    Yotoqxona: 'Bedroom',
    Mehmonxona: 'Living room',
    'Bolalar xonasi': 'Kids’ room',
    Dahliz: 'Hallway',
    Ofis: 'Office',
  },
  zakaz: {
    sarlavha: 'We also make to order',
    matn: 'Need something that isn’t in the catalogue? Send us your measurements, a photo or an idea and we will build it. Our materials are LDSP, LMDF and acrylic. We serve foreign citizens too.',
    tugma: 'Send us your idea',
  },
  material: {
    sarlavha: 'Materials and equipment',
    royxat: [
      { nom: 'LDSP', matn: 'Laminated chipboard: a sturdy, practical material.' },
      { nom: 'LMDF', matn: 'Laminated MDF: a dense, smooth material.' },
      { nom: 'Acrylic', matn: 'For glossy, smooth fronts.' },
      { nom: 'PVC edging', matn: 'Edges are sealed with PVC edge banding.' },
    ],
    uskuna: 'German equipment',
    uskunaMatn: 'All our equipment is German.',
  },
  jarayon: 'How we work',
  qadamlar: [
    { nom: 'Get in touch', matn: 'Tell us what you need by phone or Telegram.' },
    { nom: 'Measuring and design', matn: 'We take measurements and agree on materials and looks.' },
    { nom: 'Production', matn: 'We build your furniture to the agreed design, with care for quality.' },
    { nom: 'Delivery and fitting', matn: 'We bring the finished furniture and install it.' },
  ],
  forma: {
    sarlavha: 'Leave a request',
    xabar: 'New request from the website',
    ism: 'Your name',
    tel: 'Phone number',
    telXato: 'Enter the full number, for example +998 90 123 45 67',
    manzil: 'Your address',
    xarita: 'On the map',
    joylashuv: 'Add my location',
    qidirilmoqda: 'Locating…',
    joyOlindi: 'Location added',
    joyXato: 'Could not get your location, please type the address',
    zakaz: 'What furniture do you need?',
    zakazNamuna: 'For example: kitchen, 3 metres, white',
    yuborish: 'Send via Telegram',
    izoh: 'Telegram will open. Press “Send” there so your request reaches us.',
    tayyor: 'Your message is ready. If Telegram did not open:',
    ochish: 'Open Telegram',
  },
  aloqa: {
    sarlavha: 'Ready to order?',
    matn: 'Call us and we will advise you.',
    qongiroq: 'Call us',
    telegram: 'Telegram channel',
    manzil: 'Chilanzar-9, Tashkent',
  },
}

export const matnlar = { uz, ru, en }

export const TilContext = createContext<{ til: Til; setTil: (t: Til) => void }>({ til: 'uz', setTil: () => {} })

export function useTil() {
  const { til, setTil } = useContext(TilContext)
  return { til, setTil, t: matnlar[til] }
}

// Avval saqlangan tanlov, bo'lmasa brauzer tili
export function boshlangichTil(): Til {
  let saqlangan: string | null = null
  try {
    saqlangan = localStorage.getItem('til')
  } catch {
    // localStorage yopiq bo'lishi mumkin
  }
  const nomzod = saqlangan ?? navigator.language.slice(0, 2)
  return tillar.find((t) => t === nomzod) ?? 'uz'
}
