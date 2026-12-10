import crypto from 'node:crypto';

const PROJECTS_SPREADSHEET_ID = '1mZz0344RMs-UEoyb5cTD4fSPQcMGFPWK75RH6ThiBYQ';
const PROJECTS_GID = '0';

type BotLang = 'ru' | 'kg' | 'en';

interface TelegramUser {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  language_code?: string;
}

interface TelegramMessage {
  message_id: number;
  from?: TelegramUser;
  chat: { id: number; type: string };
  text?: string;
}

interface TelegramCallbackQuery {
  id: string;
  from: TelegramUser;
  message?: TelegramMessage;
  data?: string;
}

interface TelegramUpdate {
  update_id: number;
  message?: TelegramMessage;
  callback_query?: TelegramCallbackQuery;
}

interface CachedCase {
  title: string;
  category: string;
  description: string;
  url: string;
}

let cachedCases: CachedCase[] = [];
let cachedCasesAt = 0;
const CASES_CACHE_TTL_MS = 5 * 60 * 1000;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function detectLanguage(text: string, fallbackCode?: string): BotLang {
  const sample = (text || '').trim();
  if (/[өүңӨҮҢ]/.test(sample) || /\b(салам|кандай|канча|керек|баасы|кызмат|долбоор|команда|жасап|берчи)\b/i.test(sample)) {
    return 'kg';
  }
  if (/[а-яА-ЯёЁ]/.test(sample)) {
    return 'ru';
  }
  if (/[a-zA-Z]{3,}/.test(sample)) {
    return 'en';
  }
  if (fallbackCode?.toLowerCase().startsWith('ky') || fallbackCode?.toLowerCase().startsWith('kg')) {
    return 'kg';
  }
  if (fallbackCode?.toLowerCase().startsWith('en')) {
    return 'en';
  }
  return 'ru';
}

function parseCSV(csvText: string): string[][] {
  const lines: string[][] = [];
  let row: string[] = [''];
  let insideQuote = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (char === '"') {
      if (insideQuote && nextChar === '"') {
        row[row.length - 1] += '"';
        i++;
      } else {
        insideQuote = !insideQuote;
      }
    } else if (char === ',' && !insideQuote) {
      row.push('');
    } else if ((char === '\r' || char === '\n') && !insideQuote) {
      if (char === '\r' && nextChar === '\n') i++;
      lines.push(row);
      row = [''];
    } else {
      row[row.length - 1] += char;
    }
  }
  if (row.length > 1 || row[0] !== '') {
    lines.push(row);
  }
  return lines;
}

async function getLatestCases(): Promise<CachedCase[]> {
  const suiunchu: CachedCase = {
    title: 'Suiunchu',
    category: 'Веб-платформа · SaaS',
    description:
      'Платформа цифровых приглашений на свадьбу и торжества: 13 авторских шаблонов, 4 языка (KGZ/RU/KZ/UZ), мультивалютность и онлайн RSVP-список гостей.',
    url: 'https://suiunchu.com/',
  };

  if (cachedCases.length > 0 && Date.now() - cachedCasesAt < CASES_CACHE_TTL_MS) {
    return cachedCases;
  }

  try {
    const url = `https://docs.google.com/spreadsheets/d/${PROJECTS_SPREADSHEET_ID}/export?format=csv&gid=${PROJECTS_GID}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(3500) });
    if (!response.ok) return [suiunchu];
    const csvText = await response.text();
    const rows = parseCSV(csvText);
    if (rows.length < 2) return [suiunchu];

    const headers = rows[0].map((h) => h.trim().toLowerCase());
    const idxOf = (names: string[], def: number) => {
      const i = headers.findIndex((h) => names.includes(h));
      return i !== -1 ? i : def;
    };

    const titleIdx = idxOf(['title ru', 'title_ru', 'title', 'название ru', 'название'], 0);
    const catIdx = idxOf(['category ru', 'category_ru', 'category', 'категория ru', 'категория'], 2);
    const descIdx = idxOf(['description ru', 'description_ru', 'description', 'описание ru', 'описание'], 3);
    const urlIdx = idxOf(['project url', 'project_url', 'link', 'ссылка', 'case_link', 'case link'], 5);

    const parsed: CachedCase[] = rows
      .slice(1)
      .map((r) => ({
        title: (r[titleIdx] || '').trim(),
        category: (r[catIdx] || 'IT-проект').trim(),
        description: (r[descIdx] || '').trim().slice(0, 180),
        url: (r[urlIdx] || '').trim(),
      }))
      .filter((c) => c.title !== '' && !/^(скоро|coming soon)$/i.test(c.title));

    const hasSuiunchu = parsed.some(
      (c) => c.url.toLowerCase().includes('suiunchu.com') || c.title.toLowerCase().includes('suiunchu')
    );

    cachedCases = hasSuiunchu ? parsed : [suiunchu, ...parsed];
    cachedCasesAt = Date.now();
    return cachedCases;
  } catch {
    return cachedCases.length > 0 ? cachedCases : [suiunchu];
  }
}

async function tgApi(token: string, method: string, payload: Record<string, unknown>) {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return response.json().catch(() => null);
}

function getMainKeyboard(lang: BotLang) {
  if (lang === 'kg') {
    return {
      inline_keyboard: [
        [
          { text: '💼 Кызматтар жана баалар', callback_data: 'cb:services' },
          { text: '🚀 Долбоорлор', callback_data: 'cb:cases' },
        ],
        [
          { text: '👥 Команда', callback_data: 'cb:team' },
          { text: '📩 Байланышуу', callback_data: 'cb:contact' },
        ],
        [{ text: '🌐 zerodigital.dev', url: 'https://zerodigital.dev/' }],
      ],
    };
  }
  if (lang === 'en') {
    return {
      inline_keyboard: [
        [
          { text: '💼 Services & Pricing', callback_data: 'cb:services' },
          { text: '🚀 Case Studies', callback_data: 'cb:cases' },
        ],
        [
          { text: '👥 Our Team', callback_data: 'cb:team' },
          { text: '📩 Start a Project', callback_data: 'cb:contact' },
        ],
        [{ text: '🌐 zerodigital.dev', url: 'https://zerodigital.dev/' }],
      ],
    };
  }
  return {
    inline_keyboard: [
      [
        { text: '💼 Услуги и цены', callback_data: 'cb:services' },
        { text: '🚀 Наши кейсы', callback_data: 'cb:cases' },
      ],
      [
        { text: '👥 Команда', callback_data: 'cb:team' },
        { text: '📩 Обсудить проект', callback_data: 'cb:contact' },
      ],
      [{ text: '🌐 zerodigital.dev', url: 'https://zerodigital.dev/' }],
    ],
  };
}

function buildWelcomeText(lang: BotLang): string {
  if (lang === 'kg') {
    return [
      '<b>Zero Digital · AI-ассистент</b>',
      '',
      'Салам! Мен <b>Zero Digital</b> инженердик студиясынын AI-консультантымын.',
      '',
      'Веб-сервистер, мобилдик тиркемелер, AI-агенттер, 3D-архитектура жана дизайн боюнча каалаган сурооңузга жооп берем — баасын, мөөнөтүн жана ылайыктуу чечимди эсептеп берем.',
      '',
      'Төмөнкү бөлүмдөрдөн тандаңыз же долбооруңузду жөн эле жазыңыз 👇',
    ].join('\n');
  }
  if (lang === 'en') {
    return [
      '<b>Zero Digital · AI Assistant</b>',
      '',
      'Hello! I am the AI consultant of <b>Zero Digital</b> engineering studio.',
      '',
      'Ask me anything about web platforms, mobile apps, AI agents, 3D architecture, pricing, timelines, or our team — or simply describe your project idea.',
      '',
      'Choose a section below or type your question 👇',
    ].join('\n');
  }
  return [
    '<b>Zero Digital · AI-ассистент</b>',
    '',
    'Здравствуйте! Я AI-консультант инженерной студии <b>Zero Digital</b>.',
    '',
    'Отвечу на любые вопросы по веб-сервисам, мобильным приложениям, AI-агентам, 3D-архитектуре, ценам и срокам — или помогу оценить вашу идею.',
    '',
    'Выберите раздел ниже или просто напишите свой вопрос 👇',
  ].join('\n');
}

function buildServicesText(lang: BotLang): string {
  if (lang === 'kg') {
    return [
      '<b>💼 Zero Digital кызматтары жана баалары</b>',
      '',
      '<b>01 · AI Чечимдер</b> — $550 баштап (48,000 с) · 3–6 апта',
      'Акылдуу чат-боттор, AI-агенттер (Telegram / WhatsApp / Web), RAG, CRM интеграция.',
      '',
      '<b>02 · IT Иштеп чыгуу</b> — $800 баштап (70,000 с) · 4–8 апта',
      'Веб-сервистер, SaaS-платформалар, iOS/Android мобилдик тиркемелер, API.',
      '',
      '<b>03 · Дизайн &amp; Брендинг</b> — $400 баштап (35,000 с) · 2–5 апта',
      'UI/UX дизайн, Figma дизайн-системалар, логотип жана брендбук.',
      '',
      '<b>04 · Motion &amp; 3D Production</b> — $250 баштап (22,000 с) · 1–3 апта',
      '3D-архитектура, визуализация, продуктовый шоурил жана анимация.',
      '',
      '<b>05 · Digital Маркетинг</b> — $350 баштап (30,000 с) · ай сайын',
      'SMM, Meta/Google Ads, SEO жана аналитика.',
      '',
      '<b>06 · IT Консалтинг</b> — $150 баштап (13,000 с) · 1–2 апта',
      'Техникалык аудит, архитектура жана MVP планы.',
      '',
      '⚡️ Биринчи иштөөчү прототип — <b>14 күндө</b>.',
      'Идеяңызды жазыңыз — болжолдуу баасын жана мөөнөтүн эсептеп берем!',
    ].join('\n');
  }
  if (lang === 'en') {
    return [
      '<b>💼 Zero Digital Services &amp; Pricing</b>',
      '',
      '<b>01 · AI Solutions</b> — from $550 · 3–6 weeks',
      'AI agents for Telegram / WhatsApp / Web, RAG knowledge bases, CRM automation.',
      '',
      '<b>02 · IT Development</b> — from $800 · 4–8 weeks',
      'Web platforms, SaaS products, iOS/Android mobile apps, APIs &amp; backend.',
      '',
      '<b>03 · Design &amp; Branding</b> — from $400 · 2–5 weeks',
      'UI/UX product design, Figma design systems, brand identity.',
      '',
      '<b>04 · Motion &amp; 3D Production</b> — from $250 · 1–3 weeks',
      '3D architecture, product visualization, showreels &amp; UI motion.',
      '',
      '<b>05 · Digital Marketing</b> — from $350 / mo',
      'Performance strategy, Meta/Google Ads, SMM, SEO &amp; analytics.',
      '',
      '<b>06 · IT Consulting</b> — from $150 · 1–2 weeks',
      'Architecture review, tech stack audit &amp; MVP roadmap.',
      '',
      '⚡️ First working prototype in <b>14 days</b>.',
      'Tell me your idea and I will estimate scope &amp; budget!',
    ].join('\n');
  }
  return [
    '<b>💼 Услуги и цены Zero Digital</b>',
    '',
    '<b>01 · AI Решения</b> — от $550 (48,000 с) · 3–6 недель',
    'AI-агенты для Telegram / WhatsApp / Web, RAG по базе знаний, интеграция с CRM.',
    '',
    '<b>02 · IT Разработка</b> — от $800 (70,000 с) · 4–8 недель',
    'Веб-сервисы, SaaS-платформы, мобильные приложения iOS/Android, API и бэкенд.',
    '',
    '<b>03 · Дизайн &amp; Брендинг</b> — от $400 (35,000 с) · 2–5 недель',
    'UI/UX дизайн интерфейсов, Figma дизайн-системы, логотипы и брендбуки.',
    '',
    '<b>04 · Motion &amp; 3D Production</b> — от $250 (22,000 с) · 1–3 недели',
    '3D-архитектура, визуализация, продуктовые шоурилы и UI-анимация.',
    '',
    '<b>05 · Digital Маркетинг</b> — от $350 (30,000 с) · ежемесячно',
    'Performance-стратегия, Meta/Google Ads, SMM, SEO и сквозная аналитика.',
    '',
    '<b>06 · IT Консалтинг</b> — от $150 (13,000 с) · 1–2 недели',
    'Технический аудит, архитектура и план запуска MVP.',
    '',
    '⚡️ Первый рабочий прототип — за <b>14 дней</b>.',
    'Опишите вашу идею прямо здесь — помогу оценить сроки и бюджет!',
  ].join('\n');
}

function buildTeamText(lang: BotLang): string {
  if (lang === 'kg') {
    return [
      '<b>👥 Zero Digital командасы</b>',
      '',
      '• <b>Сыймык Сүйүнбеков</b> — Тең негиздөөчү, Product &amp; AI Director',
      '• <b>Эрбол Жанышов</b> — Мобилдик иштеп чыгуучу &amp; Backend Developer',
      '• <b>Радбек Ильясов</b> — Фронтенд &amp; Мобилдик иштеп чыгуучу',
      '• <b>Ырыскелди Дүйшөнбеков</b> — 3D-архитектор &amp; Дизайнер',
      '',
      '4+ жылдык инженердик тажрыйба · 40+ ишке ашкан IT-долбоор.',
      'Толугураак: https://zerodigital.dev/',
    ].join('\n');
  }
  if (lang === 'en') {
    return [
      '<b>👥 Zero Digital Team</b>',
      '',
      '• <b>Syimyk Suiunbekov</b> — Co-founder, Product &amp; AI Director',
      '• <b>Erbol Janyshov</b> — Mobile Developer &amp; Backend Engineer',
      '• <b>Radbek Iliasov</b> — Frontend &amp; Mobile Developer',
      '• <b>Yryskeldi Duishenbekov</b> — 3D Architect &amp; Designer',
      '',
      '4+ years of engineering craft · 40+ shipped IT products.',
      'More at: https://zerodigital.dev/',
    ].join('\n');
  }
  return [
    '<b>👥 Команда Zero Digital</b>',
    '',
    '• <b>Сыймык Суйунбеков</b> — Сооснователь, Product &amp; AI Director',
    '• <b>Эрбол Жанышов</b> — Мобильный разработчик &amp; Backend Developer',
    '• <b>Радбек Ильясов</b> — Фронтенд &amp; Мобильный разработчик',
    '• <b>Ырыскелди Дуйшенбеков</b> — 3D-архитектор &amp; Дизайнер',
    '',
    '4+ года инженерной практики · 40+ запущенных IT-продуктов.',
    'Подробнее: https://zerodigital.dev/',
  ].join('\n');
}

function buildContactText(lang: BotLang): string {
  if (lang === 'kg') {
    return [
      '<b>📩 Zero Digital менен байланышуу</b>',
      '',
      'Долбооруңузду жана номериңизди (же @username) ушул чатта калтырсаңыз болот — командабыз жакын арада байланышат.',
      '',
      'Же түз байланышыңыз:',
      '• Telegram: https://t.me/+905015515482',
      '• WhatsApp: https://wa.me/905015515482',
      '• Instagram: https://www.instagram.com/zero.digital.tm/',
      '• Сайт: https://zerodigital.dev/',
    ].join('\n');
  }
  if (lang === 'en') {
    return [
      '<b>📩 Contact Zero Digital</b>',
      '',
      'Leave a short description of your project and your phone/handle right here — our team will reach out shortly.',
      '',
      'Or reach us directly:',
      '• Telegram: https://t.me/+905015515482',
      '• WhatsApp: https://wa.me/905015515482',
      '• Instagram: https://www.instagram.com/zero.digital.tm/',
      '• Website: https://zerodigital.dev/',
    ].join('\n');
  }
  return [
    '<b>📩 Связаться с Zero Digital</b>',
    '',
    'Напишите здесь кратко о вашем проекте и оставьте контакт (телефон или @username) — наша команда свяжется с вами в ближайшее время.',
    '',
    'Или напишите напрямую:',
    '• Telegram: https://t.me/+905015515482',
    '• WhatsApp: https://wa.me/905015515482',
    '• Instagram: https://www.instagram.com/zero.digital.tm/',
    '• Сайт: https://zerodigital.dev/',
  ].join('\n');
}

function buildCasesText(cases: CachedCase[], lang: BotLang): string {
  const heading =
    lang === 'kg'
      ? '<b>🚀 Zero Digital долбоорлору</b>'
      : lang === 'en'
      ? '<b>🚀 Selected Case Studies</b>'
      : '<b>🚀 Наши кейсы</b>';

  const items = cases.slice(0, 6).map((c, i) => {
    const linkPart = c.url && c.url.startsWith('https://') ? `\n🔗 ${escapeHtml(c.url)}` : '';
    const descPart = c.description ? `\n${escapeHtml(c.description)}` : '';
    return `<b>${i + 1}. ${escapeHtml(c.title)}</b> <i>(${escapeHtml(c.category)})</i>${descPart}${linkPart}`;
  });

  const footer =
    lang === 'kg'
      ? '\nБардык долбоорлор: https://zerodigital.dev/'
      : lang === 'en'
      ? '\nAll case studies: https://zerodigital.dev/'
      : '\nВсе проекты: https://zerodigital.dev/';

  return [heading, '', ...items, footer].join('\n\n');
}

function looksLikeLead(text: string): boolean {
  const hasPhone = /(?:\+?\d[\d\s\-()]{8,}\d)/.test(text);
  const hasHandle = /@[a-zA-Z0-9_]{4,}/.test(text);
  const hasOrderIntent = /(заказ|хочу сайт|хочу бот|хочу приложен|нужен сайт|нужен бот|нужно приложен|созвон|свяжит|бриф|керек эле|заказ бер|жасат|байланыш|hire|quote|build me)/i.test(
    text
  );
  return hasPhone || hasHandle || (hasOrderIntent && text.length >= 25);
}

async function generateAiReply(userText: string, cases: CachedCase[], lang: BotLang): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'PLACEHOLDER_API_KEY') {
    return buildContactText(lang);
  }

  const casesSummary = cases
    .slice(0, 8)
    .map((c) => `- ${c.title} (${c.category}): ${c.description}${c.url ? ` [${c.url}]` : ''}`)
    .join('\n');

  const systemPrompt = `You are the official AI Auto-Assistant of Zero Digital (https://zerodigital.dev/), an engineering & design studio in Central Asia.

STRICT RULES:
1. Reply strictly in the same language as the user's message (Russian, Kyrgyz, or English). Detected hint: ${lang}.
2. Keep replies concise, helpful, friendly, and practical (under 900 characters, easy to read on mobile Telegram).
3. Use ONLY plain text (NO markdown asterisks ** or ### headings; simple dashes • or line breaks are fine).
4. Never invent fake projects, fake team members, or fake discounts. If the user asks for an exact custom quote, give a realistic range from our price list and invite them to leave their contact or message our founder directly.

ZERO DIGITAL KNOWLEDGE BASE:
- Website: https://zerodigital.dev/
- Experience: 4+ years of engineering practice, 40+ IT products shipped, first working prototype in 14 days.
- Services & Central Asia Pricing:
  1) AI Solutions (AI agents for Telegram/WhatsApp/Web, RAG, CRM automation): from $550 (48,000 KGS), 3–6 weeks
  2) IT Development (Web platforms, SaaS, iOS/Android mobile apps, Telegram Mini Apps, API/backend): from $800 (70,000 KGS), 4–8 weeks
  3) Design & Branding (UI/UX, Figma design systems, logo & brandbook): from $400 (35,000 KGS), 2–5 weeks
  4) Motion & 3D Production (3D architecture, visualization, showreels, UI motion): from $250 (22,000 KGS), 1–3 weeks
  5) Digital Marketing (SMM, Meta/Google Ads, SEO, analytics): from $350/mo (30,000 KGS)
  6) IT Consulting (tech audit, architecture, MVP roadmap): from $150 (13,000 KGS), 1–2 weeks
- Team:
  • Сыймык Сүйүнбеков (Syimyk Suiunbekov) — Co-founder, Product & AI Director
  • Эрбол Жанышов (Erbol Janyshov) — Mobile Developer & Backend Engineer
  • Радбек Ильясов (Radbek Iliasov) — Frontend & Mobile Developer
  • Ырыскелди Дуйшенбеков (Yryskeldi Duishenbekov) — 3D Architect & Designer
- Portfolio / Cases:
${casesSummary}
- Direct Contacts:
  • Telegram: https://t.me/+905015515482
  • WhatsApp: https://wa.me/905015515482
  • Instagram: https://www.instagram.com/zero.digital.tm/`;

  const trimmedKey = apiKey.trim();
  const models = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];

  for (const model of models) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': trimmedKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemPrompt }],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: userText }],
            },
          ],
          generationConfig: {
            temperature: 0.4,
          },
        }),
        signal: AbortSignal.timeout(12000),
      }
    );

    if (!response.ok) {
      continue;
    }

    const data = await response.json();
    const text = (data?.candidates?.[0]?.content?.parts?.[0]?.text || '').trim();
    if (text) {
      return escapeHtml(text.slice(0, 3500));
    }
  }

  throw new Error('All Gemini models failed');
}

function buildSmartFallbackReply(text: string, cases: CachedCase[], lang: BotLang): { html: string; withKeyboard: boolean } {
  const lower = text.toLowerCase();

  if (/(команд|разработчик|адис|кто у вас|кто работ|кимдер|team|founder|основател)/i.test(lower)) {
    return { html: buildTeamText(lang), withKeyboard: true };
  }
  if (/(цен|стоит|прайс|услуг|канча|баа|кызмат|сайт|приложен|тиркеме|бот|ai|ии|3d|дизайн|маркетинг|price|cost|service|app|web)/i.test(lower)) {
    return { html: buildServicesText(lang), withKeyboard: true };
  }
  if (/(кейс|проект|работ|портфол|долбоор|suiunchu|case|portfolio|work)/i.test(lower)) {
    return { html: buildCasesText(cases, lang), withKeyboard: true };
  }
  if (/^(привет|здравствуй|салам|ассалому|hello|hi|hey)\b/i.test(lower)) {
    return { html: buildWelcomeText(lang), withKeyboard: true };
  }
  return { html: buildContactText(lang), withKeyboard: true };
}

function isValidWebhookSecret(req: any): boolean {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!expected) return true;
  const header = req.headers?.['x-telegram-bot-api-secret-token'];
  if (typeof header !== 'string') return false;
  const a = Buffer.from(header);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export default async function handler(req: any, res: any) {
  if (req.method === 'GET') {
    return res.status(200).json({ ok: true, service: 'zero-digital-telegram-bot' });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!isValidWebhookSecret(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken) {
    return res.status(503).json({ error: 'Telegram bot token not configured' });
  }

  try {
    const update: TelegramUpdate =
      typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};

    // Handle inline button clicks
    if (update.callback_query) {
      const cq = update.callback_query;
      const chatId = cq.message?.chat.id;
      const lang = detectLanguage('', cq.from?.language_code);
      await tgApi(botToken, 'answerCallbackQuery', { callback_query_id: cq.id });

      if (chatId) {
        let replyText = buildWelcomeText(lang);
        if (cq.data === 'cb:services') {
          replyText = buildServicesText(lang);
        } else if (cq.data === 'cb:team') {
          replyText = buildTeamText(lang);
        } else if (cq.data === 'cb:contact') {
          replyText = buildContactText(lang);
        } else if (cq.data === 'cb:cases') {
          const cases = await getLatestCases();
          replyText = buildCasesText(cases, lang);
        }

        await tgApi(botToken, 'sendMessage', {
          chat_id: chatId,
          text: replyText,
          parse_mode: 'HTML',
          disable_web_page_preview: true,
          reply_markup: getMainKeyboard(lang),
        });
      }
      return res.status(200).json({ ok: true });
    }

    // Handle incoming text messages
    const msg = update.message;
    if (!msg || !msg.text) {
      return res.status(200).json({ ok: true });
    }

    const chatId = msg.chat.id;
    const rawText = msg.text.trim().slice(0, 1000);
    const lang = detectLanguage(rawText, msg.from?.language_code);

    // Commands
    if (/^\/start(\s|$)/i.test(rawText) || /^\/menu(\s|$)/i.test(rawText)) {
      await tgApi(botToken, 'sendMessage', {
        chat_id: chatId,
        text: buildWelcomeText(lang),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        reply_markup: getMainKeyboard(lang),
      });
      return res.status(200).json({ ok: true });
    }

    if (/^\/services(\s|$)/i.test(rawText)) {
      await tgApi(botToken, 'sendMessage', {
        chat_id: chatId,
        text: buildServicesText(lang),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        reply_markup: getMainKeyboard(lang),
      });
      return res.status(200).json({ ok: true });
    }

    if (/^\/cases(\s|$)/i.test(rawText)) {
      const cases = await getLatestCases();
      await tgApi(botToken, 'sendMessage', {
        chat_id: chatId,
        text: buildCasesText(cases, lang),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        reply_markup: getMainKeyboard(lang),
      });
      return res.status(200).json({ ok: true });
    }

    if (/^\/team(\s|$)/i.test(rawText)) {
      await tgApi(botToken, 'sendMessage', {
        chat_id: chatId,
        text: buildTeamText(lang),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        reply_markup: getMainKeyboard(lang),
      });
      return res.status(200).json({ ok: true });
    }

    if (/^\/contact(\s|$)/i.test(rawText)) {
      await tgApi(botToken, 'sendMessage', {
        chat_id: chatId,
        text: buildContactText(lang),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        reply_markup: getMainKeyboard(lang),
      });
      return res.status(200).json({ ok: true });
    }

    // Show "typing..." while Gemini generates a response
    await tgApi(botToken, 'sendChatAction', { chat_id: chatId, action: 'typing' });

    const cases = await getLatestCases();
    let replyHtml: string;
    let attachKeyboard = false;
    try {
      replyHtml = await generateAiReply(rawText, cases, lang);
    } catch {
      const fb = buildSmartFallbackReply(rawText, cases, lang);
      replyHtml = fb.html;
      attachKeyboard = fb.withKeyboard;
    }

    await tgApi(botToken, 'sendMessage', {
      chat_id: chatId,
      text: replyHtml,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      ...(attachKeyboard ? { reply_markup: getMainKeyboard(lang) } : {}),
    });

    // Optional lead alert to founder/admin chat if TELEGRAM_ADMIN_CHAT_ID is set
    const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID;
    if (adminChatId && String(chatId) !== String(adminChatId) && looksLikeLead(rawText)) {
      const userName = [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(' ') || 'Клиент';
      const handle = msg.from?.username ? `@${msg.from.username}` : `id:${msg.from?.id || chatId}`;
      const alertText = [
        '<b>🔥 Новое обращение в боте Zero Digital</b>',
        '',
        `<b>От:</b> ${escapeHtml(userName)} (${escapeHtml(handle)})`,
        `<b>Сообщение:</b>\n${escapeHtml(rawText)}`,
      ].join('\n');

      await tgApi(botToken, 'sendMessage', {
        chat_id: adminChatId,
        text: alertText,
        parse_mode: 'HTML',
      }).catch(() => {});
    }

    return res.status(200).json({ ok: true });
  } catch {
    return res.status(200).json({ ok: true });
  }
}
