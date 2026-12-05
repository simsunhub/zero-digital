import { ProjectCase, ReviewItem } from '../types';
import { Language, translations } from '../translations';

const PROJECTS_SPREADSHEET_ID = '1mZz0344RMs-UEoyb5cTD4fSPQcMGFPWK75RH6ThiBYQ';
const PROJECTS_GID = '0';
const REVIEWS_SPREADSHEET_ID = '1VjpMD7qqBRS5IjuqugMnmWyrEonPpzmNK4a0lqEiyoY';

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

const FALLBACK_IMAGES = [
  '/assets/hero-saas.jpg',
  '/assets/hero-mobile.jpg',
  '/assets/hero-ai.jpg',
  '/assets/case-brand.jpg',
];

function sanitizeImageUrl(url: string, fallbackIndex: number): string {
  const trimmed = (url || '').trim();
  const fallback = FALLBACK_IMAGES[fallbackIndex % FALLBACK_IMAGES.length];
  if (!trimmed) return fallback;
  // Guard known broken GitHub blob typo ("Wallper.jpg") from the sheet
  if (trimmed.includes('Wallper.jpg') || trimmed.includes('/blob/main/')) {
    return fallback;
  }
  if (trimmed.startsWith('/assets/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') return parsed.toString();
  } catch {
    return fallback;
  }
  return fallback;
}

function sanitizeExternalUrl(url: string, fallback: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed || trimmed === '#') return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') return parsed.toString();
  } catch {
    return fallback;
  }
  return fallback;
}

function slugify(input: string, fallbackId: string): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `case-${fallbackId}`;
}

function inferCategoryKey(category: string): 'product' | 'ai' | 'brand' {
  const lower = category.toLowerCase();
  if (lower.includes('ai') || lower.includes('ии') || lower.includes('бот')) return 'ai';
  if (
    lower.includes('brand') ||
    lower.includes('бренд') ||
    lower.includes('лого') ||
    lower.includes('дизайн') ||
    lower.includes('арт')
  ) {
    return 'brand';
  }
  return 'product';
}

interface RawSheetProject {
  id: string;
  title_ru: string;
  title_en: string;
  title_kg: string;
  client_ru: string;
  client_en: string;
  client_kg: string;
  category_ru: string;
  category_en: string;
  category_kg: string;
  description_ru: string;
  description_en: string;
  description_kg: string;
  imageUrl: string;
  projectUrl: string;
}

const PROJECTS_CACHE_KEY = 'zd_sheet_projects_v1';
let cachedSheetProjects: RawSheetProject[] | null = null;

export function getInitialCachedProjects(): RawSheetProject[] {
  if (cachedSheetProjects) return cachedSheetProjects;
  try {
    const raw = localStorage.getItem(PROJECTS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      cachedSheetProjects = parsed;
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

export async function fetchProjectsFromSheet(): Promise<RawSheetProject[]> {
  try {
    const url = `https://docs.google.com/spreadsheets/d/${PROJECTS_SPREADSHEET_ID}/export?format=csv&gid=${PROJECTS_GID}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Network error');
    const csvText = await response.text();
    const parsedData = parseCSV(csvText);
    if (parsedData.length < 2) return cachedSheetProjects || [];

    const headers = parsedData[0].map((h) => h.trim().toLowerCase());
    const getIndex = (names: string[], def: number) => {
      const idx = headers.findIndex((h) => names.includes(h));
      return idx !== -1 ? idx : def;
    };

    const titleRuIdx = getIndex(['title ru', 'title_ru', 'title', 'название ru', 'название'], 0);
    const titleEnIdx = getIndex(['title en', 'title_en', 'название en'], titleRuIdx);
    const titleKgIdx = getIndex(['title kg', 'title_kg', 'название kg'], titleRuIdx);

    const clientRuIdx = getIndex(['client ru', 'client_ru', 'client', 'клиент ru', 'клиент'], 1);
    const clientEnIdx = getIndex(['client en', 'client_en', 'клиент en'], clientRuIdx);
    const clientKgIdx = getIndex(['client kg', 'client_kg', 'клиент kg'], clientRuIdx);

    const catRuIdx = getIndex(['category ru', 'category_ru', 'category', 'категория ru', 'категория'], 2);
    const catEnIdx = getIndex(['category en', 'category_en', 'категория en'], catRuIdx);
    const catKgIdx = getIndex(['category kg', 'category_kg', 'категория kg'], catRuIdx);

    const descRuIdx = getIndex(['description ru', 'description_ru', 'description', 'описание ru', 'описание'], 3);
    const descEnIdx = getIndex(['description en', 'description_en', 'описание en'], descRuIdx);
    const descKgIdx = getIndex(['description kg', 'description_kg', 'описание kg'], descRuIdx);

    const imageIdx = getIndex(['image url', 'image_url', 'image', 'картинка'], 4);
    const urlIdx = getIndex(['project url', 'project_url', 'link', 'ссылка', 'case_link', 'case link'], 5);

    const mapped: RawSheetProject[] = parsedData
      .slice(1)
      .map((row, i) => ({
        id: String(i + 1),
        title_ru: (row[titleRuIdx] || '').trim(),
        title_en: (row[titleEnIdx] || row[titleRuIdx] || '').trim(),
        title_kg: (row[titleKgIdx] || row[titleRuIdx] || '').trim(),
        client_ru: (row[clientRuIdx] || '').trim(),
        client_en: (row[clientEnIdx] || row[clientRuIdx] || '').trim(),
        client_kg: (row[clientKgIdx] || row[clientRuIdx] || '').trim(),
        category_ru: (row[catRuIdx] || '').trim(),
        category_en: (row[catEnIdx] || row[catRuIdx] || '').trim(),
        category_kg: (row[catKgIdx] || row[catRuIdx] || '').trim(),
        description_ru: (row[descRuIdx] || '').trim(),
        description_en: (row[descEnIdx] || row[descRuIdx] || '').trim(),
        description_kg: (row[descKgIdx] || row[descRuIdx] || '').trim(),
        imageUrl: (row[imageIdx] || '').trim(),
        projectUrl: (row[urlIdx] || '#').trim(),
      }))
      .filter((item) => item.title_ru !== '' && !/^(скоро|coming soon)$/i.test(item.title_ru));

    if (mapped.length > 0) {
      cachedSheetProjects = mapped;
      try {
        localStorage.setItem(PROJECTS_CACHE_KEY, JSON.stringify(mapped));
      } catch {
        // ignore storage quota errors
      }
    }
    return mapped;
  } catch {
    return cachedSheetProjects || [];
  }
}

export function buildLocalizedProjects(
  raw: RawSheetProject[],
  language: Language,
  isLoading = false
): ProjectCase[] {
  const fallbacks = translations[language].projects.fallbackItems;
  if (!raw || raw.length === 0) return isLoading ? [] : fallbacks;

  const sheetMapped: ProjectCase[] = raw.map((item, idx) => {
    const template = fallbacks[idx % fallbacks.length];
    const title = language === 'en' ? item.title_en : language === 'kg' ? item.title_kg : item.title_ru;
    const client = language === 'en' ? item.client_en : language === 'kg' ? item.client_kg : item.client_ru;
    const category = language === 'en' ? item.category_en : language === 'kg' ? item.category_kg : item.category_ru;
    const description =
      language === 'en' ? item.description_en : language === 'kg' ? item.description_kg : item.description_ru;

    return {
      ...template,
      id: item.id,
      slug: slugify(item.title_en || item.title_ru, item.id),
      title: title || template.title,
      client: client || template.client,
      category: category || template.category,
      categoryKey: inferCategoryKey(category || template.category),
      description: description || template.description,
      imageUrl: sanitizeImageUrl(item.imageUrl, idx),
      fallbackImage: FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length],
      projectUrl: sanitizeExternalUrl(item.projectUrl, template.projectUrl),
    };
  });

  return sheetMapped;
}

interface RawSheetReview {
  id: string;
  author_ru: string;
  author_en: string;
  author_kg: string;
  role_ru: string;
  role_en: string;
  role_kg: string;
  text_ru: string;
  text_en: string;
  text_kg: string;
  rating: number;
}

let cachedSheetReviews: RawSheetReview[] | null = null;

export async function fetchReviewsFromSheet(): Promise<RawSheetReview[]> {
  if (cachedSheetReviews) return cachedSheetReviews;
  try {
    const url = `https://docs.google.com/spreadsheets/d/${REVIEWS_SPREADSHEET_ID}/export?format=csv`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Network error');
    const csvText = await response.text();
    const parsedData = parseCSV(csvText);
    if (parsedData.length < 2) return [];

    const headers = parsedData[0].map((h) => h.trim().toLowerCase());
    const getIndex = (names: string[], def: number) => {
      const idx = headers.findIndex((h) => names.includes(h));
      return idx !== -1 ? idx : def;
    };

    const authorRuIdx = getIndex(['author ru', 'author', 'имя ru', 'имя'], 0);
    const authorEnIdx = getIndex(['author en', 'имя en'], authorRuIdx);
    const authorKgIdx = getIndex(['author kg', 'имя kg'], authorRuIdx);

    const roleRuIdx = getIndex(['role ru', 'role', 'должность ru', 'должность'], 1);
    const roleEnIdx = getIndex(['role en', 'должность en'], roleRuIdx);
    const roleKgIdx = getIndex(['role kg', 'должность kg'], roleRuIdx);

    const textRuIdx = getIndex(['text ru', 'text_ru', 'отзыв ru', 'отзыв'], 2);
    const textEnIdx = getIndex(['text en', 'text_en', 'отзыв en'], textRuIdx);
    const textKgIdx = getIndex(['text kg', 'text_kg', 'отзыв kg'], textRuIdx);
    const ratingIdx = getIndex(['rating', 'оценка'], 5);

    const mapped = parsedData
      .slice(1)
      .map((row, idx) => {
        const ratingVal = parseInt(row[ratingIdx], 10);
        return {
          id: String(idx + 1),
          author_ru: (row[authorRuIdx] || '').trim(),
          author_en: (row[authorEnIdx] || row[authorRuIdx] || '').trim(),
          author_kg: (row[authorKgIdx] || row[authorRuIdx] || '').trim(),
          role_ru: (row[roleRuIdx] || '').trim(),
          role_en: (row[roleEnIdx] || row[roleRuIdx] || '').trim(),
          role_kg: (row[roleKgIdx] || row[roleRuIdx] || '').trim(),
          text_ru: (row[textRuIdx] || '').trim(),
          text_en: (row[textEnIdx] || row[textRuIdx] || '').trim(),
          text_kg: (row[textKgIdx] || row[textRuIdx] || '').trim(),
          rating: Number.isNaN(ratingVal) ? 5 : Math.min(5, Math.max(1, ratingVal)),
        };
      })
      .filter((r) => r.author_ru !== '' && r.text_ru !== '');

    cachedSheetReviews = mapped;
    return mapped;
  } catch {
    return [];
  }
}

export function buildLocalizedReviews(raw: RawSheetReview[], language: Language): ReviewItem[] {
  if (!raw || raw.length === 0) return translations[language].reviews.items;
  return raw.map((r) => ({
    id: r.id,
    author: language === 'en' ? r.author_en : language === 'kg' ? r.author_kg : r.author_ru,
    role: language === 'en' ? r.role_en : language === 'kg' ? r.role_kg : r.role_ru,
    text: language === 'en' ? r.text_en : language === 'kg' ? r.text_kg : r.text_ru,
    rating: r.rating,
  }));
}

// ==========================================
// ИНТЕГРАЦИЯ КОМАНДЫ С GOOGLE ТАБЛИЦАМИ
// ==========================================
// 1. В вашей Google Таблице создайте вкладку "Team" с колонками:
//    Name RU | Name EN | Name KG | Role RU | Role EN | Role KG |
//    Bio RU  | Bio EN  | Bio KG  | Photo URL | Handle | Social URL
//    (В Role и Bio можно разделять строки через перенос строки или символ "||")
// 2. Скопируйте число после "gid=" в URL вкладки и укажите в VITE_TEAM_GID
//    (или прямо в TEAM_GID ниже). Пока GID пуст, используются шаблонные профили.
const TEAM_SPREADSHEET_ID =
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_TEAM_SHEET_ID ||
  PROJECTS_SPREADSHEET_ID;
const TEAM_GID =
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_TEAM_GID || '';

const FALLBACK_TEAM_PHOTOS = [
  '/assets/team-1.jpg',
  '/assets/team-2.jpg',
  '/assets/team-3.jpg',
  '/assets/team-4.jpg',
];

interface RawSheetTeamMember {
  id: string;
  name_ru: string;
  name_en: string;
  name_kg: string;
  role_ru: string;
  role_en: string;
  role_kg: string;
  bio_ru: string;
  bio_en: string;
  bio_kg: string;
  photoUrl: string;
  handle: string;
  socialUrl: string;
}

const TEMPLATE_TEAM: RawSheetTeamMember[] = [
  {
    id: 'team-1',
    name_ru: 'Сыймык Суйунбеков',
    name_en: 'Syimyk Suiunbekov',
    name_kg: 'Сыймык Сүйүнбеков',
    role_ru: 'Сооснователь\nProduct & AI Director',
    role_en: 'Co-founder\nProduct & AI Director',
    role_kg: 'Тең негиздөөчү\nProduct & AI Director',
    bio_ru:
      'Сооснователь Zero Digital. Отвечает за продуктовую стратегию, AI-архитектуру и запуск цифровых решений для бизнеса.||Соединяет бизнес-метрики, инженерию и современный дизайн-подход внутри одной команды.||Лично курирует ключевые запуски от первого брифинга и прототипа до коммерческого релиза.',
    bio_en:
      'Co-founder of Zero Digital. Leads product strategy, AI architecture, and digital product launches for ambitious businesses.||Bridges business metrics, engineering craft, and editorial design inside one unified team.||Personally oversees flagship engagements from initial scoping and prototype to commercial release.',
    bio_kg:
      'Zero Digital студиясынын тең негиздөөчүсү. Бизнес үчүн продукт стратегиясына, AI-архитектурага жана санарип чечимдерди ишке киргизүүгө жооп берет.||Бизнес-метрикаларды, инженерияны жана заманбап дизайнды бирдиктүү командада айкалыштырат.||Негизги долбоорлорду биринчи брифингден жана прототиптен коммерциялык релизге чейин жеке өзү көзөмөлдөйт.',
    photoUrl: '/assets/team-1.jpg',
    handle: 'zero.digital.tm',
    socialUrl: 'https://www.instagram.com/zero.digital.tm/',
  },
  {
    id: 'team-2',
    name_ru: 'Эрбол Жанышов',
    name_en: 'Erbol Janyshov',
    name_kg: 'Эрбол Жанышов',
    role_ru: 'Мобильный разработчик\nBackend Developer',
    role_en: 'Mobile Developer\nBackend Engineer',
    role_kg: 'Мобилдик иштеп чыгуучу\nBackend Developer',
    bio_ru:
      'Разрабатывает быстрые мобильные приложения под iOS и Android и отказоустойчивую серверную архитектуру.||Специализируется на мобильной разработке, проектировании API, базах данных и платёжных интеграциях.||Обеспечивает стабильную работу сервисов под нагрузкой и чистую синхронизацию между приложением и бэкендом.',
    bio_en:
      'Builds fast iOS and Android mobile applications paired with resilient backend architecture.||Specializes in mobile engineering, API design, databases, and secure payment & CRM integrations.||Ensures reliable performance under load and seamless sync between mobile clients and servers.',
    bio_kg:
      'iOS жана Android үчүн тез мобилдик тиркемелерди жана туруктуу сервердик архитектураны иштеп чыгат.||Мобилдик иштеп чыгуу, API долбоорлоо, маалымат базалары жана төлөм интеграциялары боюнча адис.||Жүктөмдө сервистердин туруктуу иштешин жана тиркеме менен бэкенддин так синхронизациясын камсыздайт.',
    photoUrl: '/assets/team-2.jpg',
    handle: 'zero.digital.tm',
    socialUrl: 'https://t.me/+905015515482',
  },
  {
    id: 'team-3',
    name_ru: 'Радбек Ильясов',
    name_en: 'Radbek Iliasov',
    name_kg: 'Радбек Ильясов',
    role_ru: 'Фронтенд-разработчик\nFrontend Developer',
    role_en: 'Frontend Developer\nWeb UI Engineer',
    role_kg: 'Фронтенд-иштеп чыгуучу\nFrontend Developer',
    bio_ru:
      'Разрабатывает быстрые, отзывчивые веб-интерфейсы и сложные клиентские приложения на React, Next.js и TypeScript.||Превращает дизайн-системы в чистый модульный код с плавными анимациями и идеальной адаптивностью под любые экраны.||Оптимизирует скорость загрузки, производительность и удобство взаимодействия на каждом шаге пользователя.',
    bio_en:
      'Builds fast, responsive web interfaces and complex client applications with React, Next.js, and TypeScript.||Translates design systems into clean, modular code with fluid motion and pixel-accurate responsiveness across devices.||Optimizes load speed, Core Web Vitals, and interaction clarity across every user flow.',
    bio_kg:
      'React, Next.js жана TypeScript негизинде тез, ыңгайлуу веб-интерфейстерди жана татаал кардар тиркемелерин иштеп чыгат.||Дизайн-системаларды таза модулдук кодго айлантып, бардык экрандарга так ылайыкташтырат.||Жүктөө ылдамдыгын, өндүрүмдүүлүктү жана колдонуучунун ыңгайлуулугун эң жогорку деңгээлге жеткирет.',
    photoUrl: '/assets/team-3.jpg',
    handle: 'zero.digital.tm',
    socialUrl: 'https://www.instagram.com/zero.digital.tm/',
  },
  {
    id: 'team-4',
    name_ru: 'Тимур Асанов',
    name_en: 'Timur Asanov',
    name_kg: 'Тимур Асанов',
    role_ru: 'Lead Engineer\nWeb & Mobile',
    role_en: 'Lead Engineer\nWeb & Mobile',
    role_kg: 'Lead Engineer\nWeb & Mobile',
    bio_ru:
      'Руководит фронтенд- и мобильной разработкой на React, Next.js, TypeScript и Flutter.||Выстраивает CI/CD-процессы, еженедельные демо-релизы и строгий контроль производительности.||Обеспечивает 99.9% стабильности и быструю загрузку продуктов под реальной нагрузкой.',
    bio_en:
      'Leads web and mobile engineering across React, Next.js, TypeScript, and Flutter.||Runs CI/CD pipelines, weekly demo builds, and strict Core Web Vitals optimization.||Delivers 99.9% uptime and fast performance under real production traffic.',
    bio_kg:
      'React, Next.js, TypeScript жана Flutter багыттары боюнча веб жана мобилдик иштеп чыгууну жетектейт.||CI/CD процесстерин, апта сайын демо-релиздерди жана өндүрүмдүүлүктү көзөмөлдөйт.||Реалдуу жүктөмдө 99.9% туруктуулукту жана тез иштөөнү камсыздайт.',
    photoUrl: '/assets/team-4.jpg',
    handle: 'zero.digital.tm',
    socialUrl: 'https://t.me/+905015515482',
  },
];

let cachedSheetTeam: RawSheetTeamMember[] | null = null;

export async function fetchTeamFromSheet(): Promise<RawSheetTeamMember[]> {
  if (cachedSheetTeam) return cachedSheetTeam;
  if (!TEAM_GID) return [];
  try {
    const url = `https://docs.google.com/spreadsheets/d/${TEAM_SPREADSHEET_ID}/export?format=csv&gid=${TEAM_GID}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Network error');
    const csvText = await response.text();
    const parsedData = parseCSV(csvText);
    if (parsedData.length < 2) return [];

    const headers = parsedData[0].map((h) => h.trim().toLowerCase());
    const getIndex = (names: string[], def: number) => {
      const idx = headers.findIndex((h) => names.includes(h));
      return idx !== -1 ? idx : def;
    };

    const nameRuIdx = getIndex(['name ru', 'name_ru', 'name', 'имя ru', 'имя'], 0);
    const nameEnIdx = getIndex(['name en', 'name_en', 'имя en'], nameRuIdx);
    const nameKgIdx = getIndex(['name kg', 'name_kg', 'имя kg'], nameRuIdx);

    const roleRuIdx = getIndex(['role ru', 'role_ru', 'role', 'должность ru', 'должность'], 1);
    const roleEnIdx = getIndex(['role en', 'role_en', 'должность en'], roleRuIdx);
    const roleKgIdx = getIndex(['role kg', 'role_kg', 'должность kg'], roleRuIdx);

    const bioRuIdx = getIndex(['bio ru', 'bio_ru', 'bio', 'описание ru', 'описание'], 2);
    const bioEnIdx = getIndex(['bio en', 'bio_en', 'описание en'], bioRuIdx);
    const bioKgIdx = getIndex(['bio kg', 'bio_kg', 'описание kg'], bioRuIdx);

    const photoIdx = getIndex(['photo url', 'photo_url', 'image url', 'image_url', 'photo', 'фото'], 3);
    const handleIdx = getIndex(['handle', 'instagram', 'ник'], 4);
    const socialIdx = getIndex(['social url', 'social_url', 'link', 'ссылка'], 5);

    const mapped: RawSheetTeamMember[] = parsedData
      .slice(1)
      .map((row, i) => ({
        id: `sheet-team-${i + 1}`,
        name_ru: (row[nameRuIdx] || '').trim(),
        name_en: (row[nameEnIdx] || row[nameRuIdx] || '').trim(),
        name_kg: (row[nameKgIdx] || row[nameRuIdx] || '').trim(),
        role_ru: (row[roleRuIdx] || '').trim(),
        role_en: (row[roleEnIdx] || row[roleRuIdx] || '').trim(),
        role_kg: (row[roleKgIdx] || row[roleRuIdx] || '').trim(),
        bio_ru: (row[bioRuIdx] || '').trim(),
        bio_en: (row[bioEnIdx] || row[bioRuIdx] || '').trim(),
        bio_kg: (row[bioKgIdx] || row[bioRuIdx] || '').trim(),
        photoUrl: (row[photoIdx] || '').trim(),
        handle: (row[handleIdx] || 'zero.digital.tm').trim().replace(/^@/, ''),
        socialUrl: (row[socialIdx] || 'https://www.instagram.com/zero.digital.tm/').trim(),
      }))
      .filter((m) => m.name_ru !== '');

    cachedSheetTeam = mapped;
    return mapped;
  } catch {
    return [];
  }
}

export function buildLocalizedTeam(
  raw: RawSheetTeamMember[],
  language: Language
): import('../types').TeamMember[] {
  const source = raw && raw.length > 0 ? raw : TEMPLATE_TEAM;
  return source.map((m, idx) => {
    const name = language === 'en' ? m.name_en : language === 'kg' ? m.name_kg : m.name_ru;
    const roleRaw = language === 'en' ? m.role_en : language === 'kg' ? m.role_kg : m.role_ru;
    const bioRaw = language === 'en' ? m.bio_en : language === 'kg' ? m.bio_kg : m.bio_ru;
    const fallbackPhoto = FALLBACK_TEAM_PHOTOS[idx % FALLBACK_TEAM_PHOTOS.length];
    return {
      id: m.id,
      name,
      role: roleRaw.replace(/\s*\|\|\s*/g, '\n'),
      bio: bioRaw
        .split(/\s*\|\|\s*|\n+/)
        .map((p) => p.trim())
        .filter(Boolean),
      photoUrl: m.photoUrl ? sanitizeImageUrl(m.photoUrl, idx) : fallbackPhoto,
      fallbackPhoto,
      handle: m.handle || 'zero.digital.tm',
      socialUrl: sanitizeExternalUrl(m.socialUrl, 'https://www.instagram.com/zero.digital.tm/'),
    };
  });
}
