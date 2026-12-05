import { AIProjectBrief } from '../types';

function buildSmartFallbackBrief(userIdea: string, language: string): AIProjectBrief {
  const lower = userIdea.toLowerCase();
  const hasAI = /(ai|ии|бот|bot|gpt|llm|чат|chat|агент|agent|автомат|rag)/i.test(lower);
  const hasWhatsAppOrTg = /(whatsapp|ватсап|telegram|телеграм)/i.test(lower);
  const cleanedForMobile = lower.replace(/whatsapp/gi, '').replace(/web\s*app/gi, '');
  const hasMobile = /(\bmobile\b|\bapp\b|мобил|ios|android|приложен|тиркеме|достав|delivery|карт)/i.test(cleanedForMobile);
  const hasCrm = /(crm|лид|поддерж|support|клиник|запис|booking|saas|панел)/i.test(lower);
  const hasEcom = /(shop|store|market|маркет|магазин|оплат|заказ|b2b|оптом|сатуу|payment)/i.test(lower);

  const stack = new Set<string>(['PostgreSQL', 'Docker']);
  if (hasMobile) {
    stack.add('Flutter / React Native');
    stack.add('Node.js API');
    stack.add('TypeScript');
  } else if (hasAI && hasWhatsAppOrTg && !hasEcom) {
    stack.add('Python');
    stack.add('FastAPI');
    stack.add('Gemini / OpenAI RAG');
    stack.add('WhatsApp / Telegram API');
    stack.add('CRM Integration');
  } else {
    stack.add('React / Next.js');
    stack.add('TypeScript');
    stack.add('Node.js / FastAPI');
  }
  if (hasAI) {
    stack.add('Python');
    stack.add('Gemini / OpenAI RAG');
  }
  if (hasWhatsAppOrTg) {
    stack.add('WhatsApp / Telegram API');
  }
  if (hasCrm) {
    stack.add('CRM Integration');
  }
  if (hasEcom) {
    stack.add('Payment Gateway');
  }

  const timeline = hasMobile
    ? language === 'en'
      ? '6–9 weeks'
      : language === 'kg'
      ? '6–9 жума'
      : '6–9 недель'
    : hasAI
    ? language === 'en'
      ? '4–6 weeks'
      : language === 'kg'
      ? '4–6 жума'
      : '4–6 недель'
    : language === 'en'
    ? '5–7 weeks'
    : language === 'kg'
    ? '5–7 жума'
    : '5–7 недель';

  const budget = hasMobile ? '$1,400 – $2,200' : hasAI ? '$600 – $1,200' : '$900 – $1,600';

  if (language === 'en') {
    return {
      summary: `Structured MVP architecture for "${userIdea.trim()}". Focuses on fast market validation with a scalable core, clean UX, and automated operational workflows.`,
      technologies: Array.from(stack),
      estimatedTimeline: timeline,
      estimatedBudget: budget,
      keyFeatures: [
        'User onboarding, role-based access & secure authentication',
        hasAI ? 'Custom AI / RAG assistant integrated with WhatsApp & Telegram' : 'Core operational workspace & real-time state sync',
        hasEcom ? 'Order pipeline, online payments & CRM synchronization' : 'Admin analytics console with live KPI reporting',
        'Multilingual responsive interface (RU / EN / KG) & CI/CD deploy',
      ],
    };
  }

  if (language === 'kg') {
    return {
      summary: `«${userIdea.trim()}» идеясы үчүн масштабдалуучу MVP архитектурасы. Тез ишке киргизүүгө, ыңгайлуу UX интерфейске жана процесстерди автоматташтырууга багытталган.`,
      technologies: Array.from(stack),
      estimatedTimeline: timeline,
      estimatedBudget: budget,
      keyFeatures: [
        'Колдонуучу кабинети, ролдор системасы жана коопсуз авторизация',
        hasAI ? 'WhatsApp жана Telegram менен байланышкан AI / RAG ассистент' : 'Негизги жумушчу панель жана реалдуу убакытта синхронизация',
        hasEcom ? 'Буюртмалар воронкасы, онлайн төлөм жана CRM интеграциясы' : 'Админ-панель жана KPI аналитикасы',
        'Көп тилдүү адаптивдүү интерфейс (KG / RU / EN) жана булут деплой',
      ],
    };
  }

  return {
    summary: `Архитектура MVP для проекта «${userIdea.trim()}». Спроектирована для быстрого выхода на рынок с чистым интерфейсом, отказоустойчивым бэкендом и готовностью к масштабированию.`,
    technologies: Array.from(stack),
    estimatedTimeline: timeline,
    estimatedBudget: budget,
    keyFeatures: [
      'Личный кабинет, ролевая модель и защищённая авторизация',
      hasAI ? 'AI-ассистент / RAG с интеграцией в WhatsApp и Telegram' : 'Основной продуктовый модуль и синхронизация в реальном времени',
      hasEcom ? 'Воронка заказов, онлайн-оплата и двусторонняя синхронизация с CRM' : 'Админ-панель и дашборд ключевых бизнес-метрик',
      'Адаптивный интерфейс (RU / EN / KG), тестирование и CI/CD релиз',
    ],
  };
}

export const generateProjectBrief = async (
  userIdea: string,
  language: string = 'ru'
): Promise<AIProjectBrief> => {
  const safeIdea = userIdea.trim().slice(0, 500);
  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 12000);
    const response = await fetch('/api/brief', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idea: safeIdea, language }),
      signal: controller.signal,
    });
    window.clearTimeout(timeoutId);

    if (response.ok) {
      const parsed = (await response.json()) as AIProjectBrief;
      if (parsed.summary && Array.isArray(parsed.technologies) && Array.isArray(parsed.keyFeatures)) {
        return parsed;
      }
    }
  } catch {
    // Fall through to deterministic architectural brief
  }

  await new Promise((r) => setTimeout(r, 450));
  return buildSmartFallbackBrief(safeIdea, language);
};
