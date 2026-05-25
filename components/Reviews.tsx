
import React, { useState, useEffect } from 'react';
import { Star, Quote } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

// ==========================================
// НАСТРОЙКА ИНТЕГРАЦИИ С GOOGLE ТАБЛИЦАМИ
// ==========================================
// 1. Создайте или обновите Google Таблицу. Теперь сайт поддерживает перевод для ИМЕН и РОЛЕЙ!
//    Поддерживаемые заголовки (колонки можно располагать в любом порядке):
//    - Author / Author RU (Имя на русском, например: Элдияр Ж.)
//    - Author EN (Имя на английском, например: Eldiyar Zh.)
//    - Author KG (Имя на кыргызском, например: Элдияр Ж.)
//    - Role / Role RU (Должность на русском, например: Менеджер)
//    - Role EN (Должность на английском, например: Manager)
//    - Role KG (Должность на кыргызском, например: Менеджер)
//    - Text RU (Текст отзыва на русском)
//    - Text EN (Текст отзыва на английском, необязательно)
//    - Text KG (Текст отзыва на кыргызском, необязательно)
//    - Rating (Оценка от 1 до 5)
//
// 2. Поделитесь таблицей: нажмите кнопку "Поделиться" -> Доступ ограничен -> "Все, у кого есть ссылка" (в режиме "Читатель").
// 3. Скопируйте ID таблицы из ссылки и вставьте ниже:
const SPREADSHEET_ID = '1VjpMD7qqBRS5IjuqugMnmWyrEonPpzmNK4a0lqEiyoY'; 

interface RealReview {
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

const SkeletonCard: React.FC = () => (
  <div className="bg-neutral-50 dark:bg-neutral-900/40 backdrop-blur-sm border border-neutral-200 dark:border-white/5 p-8 rounded-2xl animate-pulse">
    <div className="flex gap-1 mb-6">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="w-4 h-4 bg-neutral-200 dark:bg-neutral-800 rounded-full"></div>
      ))}
    </div>
    <div className="h-4 bg-neutral-200 dark:bg-neutral-800 rounded w-full mb-3"></div>
    <div className="h-4 bg-neutral-200 dark:bg-neutral-800 rounded w-5/6 mb-8"></div>
    <div className="flex items-center gap-4 pt-6 border-t border-neutral-200 dark:border-white/5">
      <div className="w-10 h-10 rounded-full bg-neutral-200 dark:bg-neutral-800"></div>
      <div className="flex-1">
        <div className="h-3.5 bg-neutral-200 dark:bg-neutral-800 rounded w-1/3 mb-2"></div>
        <div className="h-3 bg-neutral-200 dark:bg-neutral-800 rounded w-1/4"></div>
      </div>
    </div>
  </div>
);

const Reviews: React.FC = () => {
  const { t, language } = useLanguage();
  const [reviews, setReviews] = useState<RealReview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Если ID таблицы является плейсхолдером или пуст, используем локальные переводы
    if (!SPREADSHEET_ID || SPREADSHEET_ID.includes('YOUR-SPREADSHEET-ID')) {
      const timer = setTimeout(() => {
        setLoading(false);
      }, 500);
      return () => clearTimeout(timer);
    }

    const fetchReviews = async () => {
      try {
        const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=csv`;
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

        // Маппим данные с учетом динамических индексов
        const mappedReviews: RealReview[] = parsedData
          .slice(1)
          .map((row, index) => {
            const ratingVal = parseInt(row[ratingIdx], 10);
            return {
              id: String(index + 1),
              author_ru: row[authorRuIdx] || '',
              author_en: row[authorEnIdx] || row[authorRuIdx] || '',
              author_kg: row[authorKgIdx] || row[authorRuIdx] || '',
              role_ru: row[roleRuIdx] || '',
              role_en: row[roleEnIdx] || row[roleRuIdx] || '',
              role_kg: row[roleKgIdx] || row[roleRuIdx] || '',
              text_ru: row[textRuIdx] || '',
              text_en: row[textEnIdx] || row[textRuIdx] || '',
              text_kg: row[textKgIdx] || row[textRuIdx] || '',
              rating: isNaN(ratingVal) ? 5 : ratingVal,
            };
          })
          .filter((item) => item.author_ru !== '' && item.text_ru !== ''); // Убираем пустые строки

        setReviews(mappedReviews);
      } catch (error) {
        console.error('Ошибка при загрузке отзывов из Google Таблиц, используем локальные:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, []);

  // Выбираем список отзывов: из таблицы (если загрузились) или из локального перевода
  const displayReviews = reviews.length > 0 ? reviews.map(r => ({
    id: r.id,
    author: language === 'en' ? r.author_en : language === 'kg' ? r.author_kg : r.author_ru,
    role: language === 'en' ? r.role_en : language === 'kg' ? r.role_kg : r.role_ru,
    rating: r.rating,
    text: language === 'en' ? r.text_en : language === 'kg' ? r.text_kg : r.text_ru
  })) : t.reviews.items;

  return (
    <section className="py-24 bg-white dark:bg-neutral-950 relative border-b border-neutral-100 dark:border-neutral-900 transition-colors duration-300">
      <div className="absolute top-0 left-0 w-[300px] h-[300px] bg-orange-500/5 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="max-w-[1400px] mx-auto px-6 md:px-12 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold tracking-tighter mb-4 text-neutral-900 dark:text-white">{t.reviews.title}</h2>
          <p className="text-neutral-500 dark:text-neutral-500 max-w-xl mx-auto">{t.reviews.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {loading ? (
            // Скелетоны при загрузке
            [...Array(3)].map((_, i) => <SkeletonCard key={i} />)
          ) : (
            // Реальные отзывы
            displayReviews.map((review) => (
              <div 
                key={review.id} 
                className="bg-neutral-50 dark:bg-neutral-900/40 backdrop-blur-sm border border-neutral-200 dark:border-white/5 p-8 rounded-2xl relative group hover:border-orange-500/30 transition-all duration-300 shadow-sm dark:shadow-none flex flex-col justify-between"
              >
                <div>
                  <div className="absolute top-6 right-6 text-neutral-200 dark:text-neutral-800 group-hover:text-neutral-300 dark:group-hover:text-neutral-700 transition-colors">
                    <Quote size={40} />
                  </div>

                  <div className="flex gap-1 mb-6">
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} 
                        size={16} 
                        className={`${i < review.rating ? 'text-orange-500 fill-orange-500' : 'text-neutral-300 dark:text-neutral-800'}`} 
                      />
                    ))}
                  </div>

                  <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed mb-8 relative z-10">
                    "{review.text}"
                  </p>
                </div>

                <div className="flex items-center gap-4 pt-6 border-t border-neutral-200 dark:border-white/5 mt-auto">
                  <div className="w-10 h-10 rounded-full bg-neutral-200 dark:bg-gradient-to-br dark:from-neutral-800 dark:to-neutral-900 flex items-center justify-center font-bold text-neutral-500 text-sm flex-shrink-0">
                    {review.author.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-neutral-900 dark:text-white text-sm">{review.author}</h4>
                    <span className="text-neutral-500 text-xs block">{review.role}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
};

export default Reviews;
