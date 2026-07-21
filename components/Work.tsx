
import React, { useState, useEffect } from 'react';
import { ExternalLink, Instagram } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

// ==========================================
// НАСТРОЙКА ИНТЕГРАЦИИ КЕЙСОВ С GOOGLE ТАБЛИЦАМИ
// ==========================================
// 1. В вашей Google Таблице создайте новую вкладку (лист) для Портфолио (кейсов).
//    Поддерживаемые заголовки (колонки можно располагать в любом порядке):
//    - Title / Title RU (Название проекта на русском, например: Zeroflow)
//    - Title EN (Название на английском, например: Zeroflow)
//    - Title KG (Название на кыргызском, например: Zeroflow)
//    - Client / Client RU (Имя клиента на русском, например: Zeroflow)
//    - Client EN (Имя клиента на английском, например: Zeroflow)
//    - Client KG (Имя клиента на кыргызском, например: Zeroflow)
//    - Category / Category RU (Категория на русском, например: Веб-продукт)
//    - Category EN (Категория на английском, например: Web Product)
//    - Category KG (Категория на кыргызском, например: Веб-продукт)
//    - Description / Description RU (Описание проекта на русском)
//    - Description EN (Описание проекта на английском)
//    - Description KG (Описание проекта на кыргызском)
//    - Image URL / Image (Ссылка на картинку проекта)
//    - Project URL / Link (Ссылка на Behance / сайт проекта)
//
// 2. Кликните на созданную вкладку в вашем браузере и скопируйте число в самом конце URL после "gid=" (например: gid=145789234).
// 3. Вставьте ID таблицы и GID новой вкладки ниже:
const SPREADSHEET_ID = '1mZz0344RMs-UEoyb5cTD4fSPQcMGFPWK75RH6ThiBYQ'; 
const PROJECTS_GID = '0'; // Использовать первую вкладку (Лист1) таблицы портфолио

interface RealProject {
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

// Простой и надежный парсер CSV с поддержкой кавычек и переносов строк внутри ячеек
function parseCSV(csvText: string): string[][] {
  const lines: string[][] = [];
  let row: string[] = [""];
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
      row.push("");
    } else if ((char === '\r' || char === '\n') && !insideQuote) {
      if (char === '\r' && nextChar === '\n') {
        i++;
      }
      lines.push(row);
      row = [""];
    } else {
      row[row.length - 1] += char;
    }
  }
  if (row.length > 1 || row[0] !== "") {
    lines.push(row);
  }
  return lines;
}

const SkeletonProject: React.FC = () => (
  <div className="animate-pulse grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
    <div className="lg:col-span-8 overflow-hidden rounded-sm aspect-[4/3] md:aspect-[16/9] bg-neutral-200 dark:bg-neutral-900"></div>
    <div className="lg:col-span-4 flex flex-col justify-center">
      <div className="h-8 bg-neutral-200 dark:bg-neutral-900 rounded w-2/3 mb-4"></div>
      <div className="h-4 bg-neutral-200 dark:bg-neutral-900 rounded w-full mb-2"></div>
      <div className="h-4 bg-neutral-200 dark:bg-neutral-900 rounded w-5/6 mb-8"></div>
      <div className="h-3 bg-neutral-200 dark:bg-neutral-900 rounded w-1/4 mb-1"></div>
      <div className="h-4 bg-neutral-200 dark:bg-neutral-900 rounded w-1/2 mb-8"></div>
      <div className="h-3 bg-neutral-200 dark:bg-neutral-900 rounded w-1/4 mb-1"></div>
      <div className="h-4 bg-neutral-200 dark:bg-neutral-900 rounded w-1/2 mb-12"></div>
      <div className="h-6 bg-neutral-200 dark:bg-neutral-900 rounded w-1/3"></div>
    </div>
  </div>
);

const Work: React.FC = () => {
  const { t, language } = useLanguage();
  const [projects, setProjects] = useState<RealProject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Если GID не указан или остался плейсхолдером, используем локальные кейсы
    if (!PROJECTS_GID || PROJECTS_GID.includes('YOUR-PROJECTS-GID')) {
      const timer = setTimeout(() => {
        setLoading(false);
      }, 500);
      return () => clearTimeout(timer);
    }

    const fetchProjects = async () => {
      try {
        const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=csv&gid=${PROJECTS_GID}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Network error');
        
        const csvText = await response.text();
        const parsedData = parseCSV(csvText);

        if (parsedData.length < 2) return;

        // Определяем индексы колонок динамически по заголовкам
        const headers = parsedData[0].map(h => h.trim().toLowerCase());
        
        const getIndex = (possibleNames: string[], defaultIdx: number) => {
          const idx = headers.findIndex(h => possibleNames.includes(h));
          return idx !== -1 ? idx : defaultIdx;
        };

        const titleRuIdx = getIndex(['title ru', 'title_ru', 'title', 'название ru', 'название'], 0);
        const titleEnIdx = getIndex(['title en', 'title_en', 'название en'], titleRuIdx);
        const titleKgIdx = getIndex(['title kg', 'title_kg', 'название kg'], titleRuIdx);
        
        const clientRuIdx = getIndex(['client ru', 'client_ru', 'client', 'клиент ru', 'клиент'], 1);
        const clientEnIdx = getIndex(['client en', 'client_en', 'клиент en'], clientRuIdx);
        const clientKgIdx = getIndex(['client kg', 'client_kg', 'клиент kg'], clientRuIdx);

        const categoryRuIdx = getIndex(['category ru', 'category_ru', 'category', 'категория ru', 'категория'], 2);
        const categoryEnIdx = getIndex(['category en', 'category_en', 'категория en'], categoryRuIdx);
        const categoryKgIdx = getIndex(['category kg', 'category_kg', 'категория kg'], categoryRuIdx);

        const descRuIdx = getIndex(['description ru', 'description_ru', 'description', 'описание ru', 'описание'], 3);
        const descEnIdx = getIndex(['description en', 'description_en', 'описание en'], descRuIdx);
        const descKgIdx = getIndex(['description kg', 'description_kg', 'описание kg'], descRuIdx);

        const imageIdx = getIndex(['image url', 'image_url', 'image', 'картинка'], 4);
        const urlIdx = getIndex(['project url', 'project_url', 'link', 'ссылка', 'case_link', 'case link'], 5);

        // Маппим данные
        const mappedProjects: RealProject[] = parsedData
          .slice(1)
          .map((row, index) => {
            return {
              id: String(index + 1),
              title_ru: row[titleRuIdx] || '',
              title_en: row[titleEnIdx] || row[titleRuIdx] || '',
              title_kg: row[titleKgIdx] || row[titleRuIdx] || '',
              client_ru: row[clientRuIdx] || '',
              client_en: row[clientEnIdx] || row[clientRuIdx] || '',
              client_kg: row[clientKgIdx] || row[clientRuIdx] || '',
              category_ru: row[categoryRuIdx] || '',
              category_en: row[categoryEnIdx] || row[categoryRuIdx] || '',
              category_kg: row[categoryKgIdx] || row[categoryRuIdx] || '',
              description_ru: row[descRuIdx] || '',
              description_en: row[descEnIdx] || row[descRuIdx] || '',
              description_kg: row[descKgIdx] || row[descRuIdx] || '',
              imageUrl: row[imageIdx] || '',
              projectUrl: row[urlIdx] || '#',
            };
          })
          .filter((item) => item.title_ru !== ''); // Фильтруем пустые строки

        setProjects(mappedProjects);
      } catch (error) {
        console.error('Ошибка при загрузке кейсов из Google Таблиц, используем локальные:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  // Если динамические проекты загружены, используем их, иначе локальный fallback
  const getClientName = (id: string) => {
    if (projects.length > 0) {
      const proj = projects.find(p => p.id === id);
      if (proj) {
        return language === 'en' ? proj.client_en : language === 'kg' ? proj.client_kg : proj.client_ru;
      }
    }
    const map: Record<string, string> = {
        '1': 'Zeroflow',
        '2': 'Jegendei Boldum',
        '3': 'Jashtar kyimyly'
    };
    return map[id] || '';
  };
  
  const getImageUrl = (id: string) => {
    if (projects.length > 0) {
      const proj = projects.find(p => p.id === id);
      return proj ? proj.imageUrl : '';
    }
    const map: Record<string, string> = {
        '1': 'https://cdn.jsdelivr.net/gh/simsunhub/zero-assets@main/logos/zeroflow.jpg',
        '2': 'https://i.pinimg.com/736x/6f/b8/3b/6fb83b713f628101e5d725469da81a8f.jpg',
        '3': 'https://i.pinimg.com/736x/67/5b/ba/675bba2aa1a5ee7695827d690847b1e3.jpg',
    };
    return map[id];
  };

  const getProjectUrl = (id: string) => {
    if (projects.length > 0) {
      const proj = projects.find(p => p.id === id);
      return proj ? proj.projectUrl : '#';
    }
    const map: Record<string, string> = {
      '1': 'https://zeroflow.web.app/',
      '2': 'https://www.behance.net/gallery/188786841/Jegendei-Boldum',
      '3': 'https://www.behance.net/gallery/200355969/Logo-Brand-Identity-Design',
    };
    return map[id] || '#';
  };

  const displayProjects = projects.length > 0 ? projects.map(p => ({
    id: p.id,
    title: language === 'en' ? p.title_en : language === 'kg' ? p.title_kg : p.title_ru,
    category: language === 'en' ? p.category_en : language === 'kg' ? p.category_kg : p.category_ru,
    description: language === 'en' ? p.description_en : language === 'kg' ? p.description_kg : p.description_ru,
  })) : t.work.items;

  return (
    <section className="py-24 bg-white dark:bg-neutral-950 transition-colors duration-300">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-xl">
            <h2 className="text-4xl md:text-6xl font-bold tracking-tighter mb-6 text-neutral-900 dark:text-white">{t.work.title}</h2>
            <p className="text-neutral-500 dark:text-neutral-400 text-sm md:text-base">
                {t.work.subtitle}
            </p>
          </div>
        </div>

        <div className="space-y-32">
          {loading ? (
            // Скелетоны во время загрузки
            [...Array(2)].map((_, i) => <SkeletonProject key={i} />)
          ) : (
            // Вывод реальных проектов
            displayProjects.map((project, index) => (
              <div key={project.id} className="group grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
                
                <div className={`lg:col-span-8 overflow-hidden rounded-sm ${index % 2 !== 0 ? 'lg:order-2' : ''}`}>
                  <a 
                      href={getProjectUrl(project.id)} 
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block relative aspect-[4/3] md:aspect-[16/9] overflow-hidden bg-neutral-100 dark:bg-neutral-900 group-hover:opacity-90 transition-opacity cursor-pointer border border-neutral-200 dark:border-white/5"
                  >
                      <img
                      src={getImageUrl(project.id)}
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                  </a>
                </div>

                <div className={`lg:col-span-4 flex flex-col justify-center ${index % 2 !== 0 ? 'lg:order-1 lg:text-right items-end' : ''}`}>
                   <h3 className="text-3xl md:text-4xl font-bold mb-4 text-neutral-900 dark:text-white">{project.title}</h3>
                   <p className="text-neutral-500 dark:text-neutral-400 mb-8 max-w-sm leading-relaxed text-sm md:text-base">
                      {project.description}
                   </p>
                   
                   <div className="flex flex-col gap-1 mb-8">
                       <span className="text-xs uppercase tracking-widest text-neutral-400 dark:text-neutral-500">{t.work.clientLabel}</span>
                       <span className="font-medium text-neutral-900 dark:text-white">{getClientName(project.id)}</span>
                   </div>
                   
                   <div className="flex flex-col gap-1 mb-12">
                       <span className="text-xs uppercase tracking-widest text-neutral-400 dark:text-neutral-500">{t.work.categoryLabel}</span>
                       <span className="font-medium text-neutral-900 dark:text-white">{project.category}</span>
                   </div>

                   <a 
                      href={getProjectUrl(project.id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-lg font-medium border-b border-neutral-900 dark:border-white pb-1 text-neutral-900 dark:text-white hover:text-orange-500 dark:hover:text-orange-500 hover:border-orange-500 dark:hover:border-orange-500 transition-colors w-max cursor-pointer"
                   >
                      {t.work.viewCase} <ExternalLink size={16} />
                   </a>
                </div>

              </div>
            ))
          )}
        </div>
        
        <div className="mt-32 text-center">
             <a 
                href="https://www.instagram.com/zero.digital.tm/" 
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-12 py-4 border border-neutral-200 dark:border-white/20 rounded-full text-neutral-900 dark:text-white hover:bg-neutral-900 hover:text-white dark:hover:bg-white dark:hover:text-black transition-all cursor-pointer z-20"
             >
                <Instagram size={20} />
                {t.work.viewAll}
             </a>
        </div>
      </div>
    </section>
  );
};

export default Work;
