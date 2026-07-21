
export type Language = 'ru' | 'en' | 'kg';

export const translations = {
  ru: {
    nav: {
      services: 'Услуги',
      work: 'Портфолио',
      process: 'Процесс',
      planner: 'AI Расчет',
      cta: 'Обсудить проект',
    },
    hero: {
      badge: 'AI • IT • Маркетинг • Дизайн',
      title: 'Цифровые решения',
      subtitle: 'для нового времени',
      desc: 'Zero Digital — студия полного цикла. Мы объединяем AI технологии, разработку и маркетинг для роста вашего бизнеса.',
      startProject: 'Начать проект',
      ourCases: 'Наши кейсы',
      whatsapp: 'Написать в Whatsapp',
    },
    services: {
      label: 'Компетенции Zero Digital',
      title: 'Наши услуги',
      items: [
        {
          id: '1',
          title: 'AI Решения',
          description: 'Внедрение искусственного интеллекта в бизнес-процессы. Разработка умных чат-ботов, автоматизация поддержки клиентов, аналитика данных и генеративные модели для вашего контента.',
          price: 'от $1,500 / 130,000 с',
          timeline: '3-6 недель',
        },
        {
          id: '2',
          title: 'IT Разработка',
          description: 'Создание высоконагруженных веб-сервисов, мобильных приложений (iOS/Android) и корпоративного ПО. Мы пишем чистый, масштабируемый код для долгосрочного успеха.',
          price: 'от $2,000 / 170,000 с',
          timeline: '4-8 недель',
        },
        {
          id: '3',
          title: 'Digital Маркетинг',
          description: 'Комплексные маркетинговые стратегии. SMM, таргетированная реклама, контекстная реклама и SEO-оптимизация. Мы приводим не просто трафик, а реальных клиентов.',
          price: 'от $800 / 70,000 с',
          timeline: 'Ежемесячно',
        },
        {
          id: '4',
          title: 'Дизайн & Брендинг',
          description: 'UI/UX дизайн интерфейсов, создание логотипов и брендбуков. Мы упаковываем смыслы в визуальную форму, которая продает и запоминается.',
          price: 'от $1,000 / 85,000 с',
          timeline: '2-5 недель',
        },
        {
          id: '5',
          title: 'Motion & Production',
          description: 'Анимационные ролики, 3D графика и видеопродакшн для рекламы. Создаем динамичный контент, который удерживает внимание аудитории.',
          price: 'от $600 / 50,000 с',
          timeline: '1-3 недели',
        },
        {
          id: '6',
          title: 'IT Консалтинг',
          description: 'Технический аудит и консалтинг. Помогаем выбрать правильный стек технологий, оптимизировать инфраструктуру и выстроить процессы цифровизации.',
          price: 'от $400 / 35,000 с',
          timeline: '1-2 недели',
        },
      ],
      timelineLabel: 'Сроки реализации',
      budgetLabel: 'Бюджет',
      orderBtn: 'Заказать услугу',
    },
    work: {
      title: 'Реализованные проекты',
      subtitle: 'Доверие клиентов из 9 стран мира, от локальных бизнесов до международных компаний',
      clientLabel: 'Клиент',
      categoryLabel: 'Категория',
      viewCase: 'Смотреть кейс',
      viewAll: 'Посмотреть все проекты',
      items: [
         {
            id: '1',
            title: 'Zeroflow',
            category: 'Веб-продукт',
            description: 'Разработка дизайна и бренд-опыта для минималистичного веб-продукта ZeroFlow с фокусом на чистоту.',
          },
          {
            id: '2',
            title: 'Jegendei Boldum',
            category: 'Арт-дирекшн',
            description: 'Визуальное оформление и дизайн обложки для музыкального проекта',
          },
          {
            id: '3',
            title: 'Brand Identity',
            category: 'Логотип',
            description: 'Разработка уникального стиля, логотипа и бренд-айдентики',
          },
      ]
    },
    reviews: {
      title: 'Отзывы клиентов',
      subtitle: 'Что говорят о сотрудничестве с нами',
      items: [
        {
          id: '1',
          author: 'Азамат К.',
          role: 'CEO, Logistics Co',
          text: 'Внедрение AI-бота в нашу службу поддержки сократило нагрузку на операторов на 40%. Команда Zero Digital сделала всё быстро и четко.',
          rating: 5
        },
        {
          id: '2',
          author: 'Елена С.',
          role: 'Marketing Director',
          text: 'Заказывали ребрендинг и новый сайт. Результат превзошел ожидания — конверсия выросла уже в первый месяц после запуска.',
          rating: 5
        },
        {
          id: '3',
          author: 'Мурат Б.',
          role: 'Founder, EdTech Startup',
          text: 'Отличная техническая экспертиза. Разработали MVP мобильного приложения в сжатые сроки, что помогло нам привлечь первые инвестиции.',
          rating: 5
        }
      ]
    },
    process: {
      teamTitle: 'Команда Zero Digital —\nэксперты нового поколения',
      stepsTitle: 'Этапы работы',
      steps: [
        'Обращение в Zero',
        'Брифинг и анализ задачи',
        'Стратегия и смета',
        'Подписание договора',
        'Исследование и концепция',
        'Разработка структуры',
        'Дизайн и прототипирование',
        'Разработка и тесты',
        'Релиз проекта',
        'Закрывающие документы',
        'Поддержка и развитие',
      ],
      roles: {
        strategy: 'Стратегия & AI',
        marketing: 'Маркетинг',
        dev: 'Разработка',
        design: 'Дизайн',
      }
    },
    planner: {
      badge: 'AI Project Scope',
      title: 'Рассчитать проект с AI',
      subtitle: 'Опишите вашу идею, и наш AI составит предварительный бриф, подберет стек технологий и оценит сроки MVP.',
      placeholder: 'Например: Маркетплейс для продажи крафтовой мебели с AR-примеркой...',
      btnGenerate: 'Сгенерировать бриф',
      btnGenerating: 'Анализ концепции...',
      resultTitle: 'Результат анализа',
      restart: 'Начать заново',
      summary: 'Резюме',
      stack: 'Технологии',
      timeline: 'Сроки MVP',
      estimation: 'Предварительная оценка',
      features: 'Ключевые функции',
      whatsappBtn: 'Отправить бриф в WhatsApp',
    },
    contact: {
      title: 'Готовы начать\n',
      titleAccent: 'трансформацию?',
      subtitle: 'Заполните форму, и команда Zero Digital свяжется с вами для обсуждения деталей.',
      nameLabel: 'Ваше имя',
      namePlaceholder: 'Имя',
      phoneLabel: 'Номер телефона',
      methodLabel: 'Где вам удобнее ответить?',
      methods: {
        whatsapp: 'Whatsapp',
        telegram: 'Telegram',
      },
      submit: 'Отправить заявку',
      fillPrompt: 'Заполните данные',
      disclaimer: 'Нажимая кнопку, вы перейдете в WhatsApp для отправки сообщения.',
      contactUs: 'Свяжитесь с нами',
      socials: 'Социальные сети',
      footer: '© 2024 Zero Digital. Все права защищены.',
      links: {
          privacy: 'Политика конфиденциальности',
          terms: 'Условия использования'
      }
    },
    legal: {
        privacyTitle: "Политика конфиденциальности",
        privacyContent: [
            "1. Введение. Мы в Zero Digital уважаем вашу конфиденциальность и стремимся защищать ваши личные данные. Настоящая Политика описывает, как мы собираем, используем и обрабатываем информацию.",
            "2. Сбор информации. Мы собираем только те данные, которые вы предоставляете нам добровольно через формы обратной связи: имя и номер телефона. Эти данные необходимы для связи с вами и обсуждения вашего проекта.",
            "3. Использование данных. Ваша информация используется исключительно для: обратной связи по вашим запросам, предоставления консультаций и подготовки коммерческих предложений. Мы не используем ваши данные для спам-рассылок.",
            "4. Защита данных. Мы принимаем все необходимые технические меры для защиты вашей личной информации от несанкционированного доступа. Мы не передаем и не продаем ваши данные третьим лицам.",
            "5. Связь с нами. Если у вас есть вопросы по поводу использования ваших данных, вы можете связаться с нами по адресу: zerodigital.tm.info@gmail.com"
        ],
        termsTitle: "Условия использования",
        termsContent: [
            "1. Общие положения. Добро пожаловать на сайт Zero Digital. Используя этот сайт, вы соглашаетесь соблюдать следующие условия использования. Если вы не согласны с ними, пожалуйста, не используйте наш сайт.",
            "2. Интеллектуальная собственность. Весь контент на этом сайте, включая текст, графику, логотипы, изображения и программный код, является собственностью Zero Digital и защищен законами об авторском праве. Использование материалов без письменного разрешения запрещено.",
            "3. Услуги. Zero Digital предоставляет услуги в области AI-разработки, IT, маркетинга и дизайна. Описание услуг на сайте носит информационный характер и не является публичной офертой.",
            "4. Ограничение ответственности. Мы стремимся к тому, чтобы информация на сайте была актуальной, но не гарантируем ее полную точность. Zero Digital не несет ответственности за любой ущерб, возникший в результате использования сайта.",
            "5. Изменения условий. Мы оставляем за собой право обновлять данные условия в любое время без предварительного уведомления. Продолжение использования сайта после внесения изменений означает ваше согласие с ними."
        ]
    }
  },
  en: {
    nav: {
      services: 'Services',
      work: 'Portfolio',
      process: 'Process',
      planner: 'AI Planner',
      cta: 'Discuss Project',
    },
    hero: {
      badge: 'AI • IT • Marketing • Design',
      title: 'Digital Solutions',
      subtitle: 'for the New Era',
      desc: 'Zero Digital is a full-cycle agency. We combine AI technologies, development, and marketing to grow your business.',
      startProject: 'Start Project',
      ourCases: 'Our Cases',
      whatsapp: 'Write to WhatsApp',
    },
    services: {
      label: 'Zero Digital Competencies',
      title: 'Our Services',
      items: [
        {
          id: '1',
          title: 'AI Solutions',
          description: 'Implementing AI into business processes. Smart chatbots, customer support automation, data analytics, and generative models for your content.',
          price: 'from $1,500',
          timeline: '3-6 weeks',
        },
        {
          id: '2',
          title: 'IT Development',
          description: 'Creating high-load web services, mobile apps (iOS/Android), and corporate software. We write clean, scalable code for long-term success.',
          price: 'from $2,000',
          timeline: '4-8 weeks',
        },
        {
          id: '3',
          title: 'Digital Marketing',
          description: 'Comprehensive marketing strategies. SMM, targeted ads, PPC, and SEO. We bring not just traffic, but real customers.',
          price: 'from $800',
          timeline: 'Monthly',
        },
        {
          id: '4',
          title: 'Design & Branding',
          description: 'UI/UX interface design, logo creation, and brand books. We package meanings into visual forms that sell and leave a lasting impression.',
          price: 'from $1,000',
          timeline: '2-5 weeks',
        },
        {
          id: '5',
          title: 'Motion & Production',
          description: 'Animated videos, 3D graphics, and video production for ads. We create dynamic content that captures audience attention.',
          price: 'from $600',
          timeline: '1-3 weeks',
        },
        {
          id: '6',
          title: 'IT Consulting',
          description: 'Technical audit and consulting. We help choose the right tech stack, optimize infrastructure, and build digitalization processes.',
          price: 'from $400',
          timeline: '1-2 weeks',
        },
      ],
      timelineLabel: 'Timeline',
      budgetLabel: 'Budget',
      orderBtn: 'Order Service',
    },
    work: {
      title: 'Selected Projects',
      subtitle: 'Trusted by clients from 9 countries, from local businesses to international companies',
      clientLabel: 'Client',
      categoryLabel: 'Category',
      viewCase: 'View Case',
      viewAll: 'View All Projects',
      items: [
         {
            id: '1',
            title: 'Zeroflow',
            category: 'Web Product',
            description: 'Development of a minimalist focus web product design and brand experience for ZeroFlow.',
          },
          {
            id: '2',
            title: 'Jegendei Boldum',
            category: 'Art Direction',
            description: 'Visual identity and cover design for a music project',
          },
          {
            id: '3',
            title: 'Brand Identity',
            category: 'Logo Design',
            description: 'Development of unique style, logo and brand identity',
          },
      ]
    },
    reviews: {
      title: 'Client Reviews',
      subtitle: 'What they say about working with us',
      items: [
        {
          id: '1',
          author: 'Azamat K.',
          role: 'CEO, Logistics Co',
          text: 'Implementing the AI bot into our support service reduced the load on operators by 40%. The Zero Digital team did everything quickly and precisely.',
          rating: 5
        },
        {
          id: '2',
          author: 'Elena S.',
          role: 'Marketing Director',
          text: 'We ordered rebranding and a new website. The result exceeded expectations — conversion rates increased in the first month after launch.',
          rating: 5
        },
        {
          id: '3',
          author: 'Murat B.',
          role: 'Founder, EdTech Startup',
          text: 'Excellent technical expertise. They developed our mobile app MVP in a short time frame, which helped us attract our first investments.',
          rating: 5
        }
      ]
    },
    process: {
      teamTitle: 'Zero Digital Team —\nNext Gen Experts',
      stepsTitle: 'Workflow',
      steps: [
        'Contact Zero',
        'Briefing & Analysis',
        'Strategy & Estimate',
        'Signing Contract',
        'Research & Concept',
        'Structure Development',
        'Design & Prototyping',
        'Development & Tests',
        'Project Release',
        'Closing Documents',
        'Support & Growth',
      ],
      roles: {
        strategy: 'Strategy & AI',
        marketing: 'Marketing',
        dev: 'Development',
        design: 'Design',
      }
    },
    planner: {
      badge: 'AI Project Scope',
      title: 'Calculate with AI',
      subtitle: 'Describe your idea, and our AI will create a preliminary brief, select the tech stack, and estimate MVP timelines.',
      placeholder: 'Ex: Marketplace for selling craft furniture with AR try-on...',
      btnGenerate: 'Generate Brief',
      btnGenerating: 'Analyzing...',
      resultTitle: 'Analysis Result',
      restart: 'Start Over',
      summary: 'Summary',
      stack: 'Tech Stack',
      timeline: 'MVP Timeline',
      estimation: 'Preliminary Estimate',
      features: 'Key Features',
      whatsappBtn: 'Send Brief to WhatsApp',
    },
    contact: {
      title: 'Ready to start\n',
      titleAccent: 'transformation?',
      subtitle: 'Fill out the form, and the Zero Digital team will contact you to discuss details.',
      nameLabel: 'Your Name',
      namePlaceholder: 'Name',
      phoneLabel: 'Phone Number',
      methodLabel: 'Preferred contact method?',
      methods: {
        whatsapp: 'Whatsapp',
        telegram: 'Telegram',
      },
      submit: 'Send Request',
      fillPrompt: 'Fill in details',
      disclaimer: 'Clicking the button will open WhatsApp to send the message.',
      contactUs: 'Contact Us',
      socials: 'Social Media',
      footer: '© 2024 Zero Digital. All rights reserved.',
      links: {
          privacy: 'Privacy Policy',
          terms: 'Terms of Service'
      }
    },
    legal: {
        privacyTitle: "Privacy Policy",
        privacyContent: [
            "1. Introduction. At Zero Digital, we respect your privacy and are committed to protecting your personal data. This Policy describes how we collect, use, and process information.",
            "2. Information Collection. We collect only the data you voluntarily provide to us via contact forms: name and phone number. This data is necessary to contact you and discuss your project.",
            "3. Use of Data. Your information is used solely for: responding to your inquiries, providing consultations, and preparing business proposals. We do not use your data for spam.",
            "4. Data Protection. We implement all necessary technical measures to protect your personal information from unauthorized access. We do not share or sell your data to third parties.",
            "5. Contact Us. If you have questions regarding the use of your data, you can contact us at: zerodigital.tm.info@gmail.com"
        ],
        termsTitle: "Terms of Service",
        termsContent: [
            "1. General Provisions. Welcome to Zero Digital. By using this website, you agree to comply with the following terms of use. If you do not agree, please do not use our site.",
            "2. Intellectual Property. All content on this site, including text, graphics, logos, images, and code, is the property of Zero Digital and is protected by copyright laws. Use of materials without written permission is prohibited.",
            "3. Services. Zero Digital provides services in AI development, IT, marketing, and design. Service descriptions on the site are for informational purposes and do not constitute a public offer.",
            "4. Limitation of Liability. We strive to ensure information on the site is current but do not guarantee its complete accuracy. Zero Digital is not liable for any damages arising from the use of the site.",
            "5. Changes to Terms. We reserve the right to update these terms at any time without prior notice. Continued use of the site after changes implies your acceptance of them."
        ]
    }
  },
  kg: {
    nav: {
      services: 'Кызматтар',
      work: 'Портфолио',
      process: 'Процесс',
      planner: 'AI Эсептөө',
      cta: 'Долбоорду талкуулоо',
    },
    hero: {
      badge: 'AI • IT • Маркетинг • Дизайн',
      title: 'Санариптик чечимдер',
      subtitle: 'жаңы доор үчүн',
      desc: 'Zero Digital — толук циклдуу студия. Биз бизнесиңизди өстүрүү үчүн AI технологияларын, программалоону жана маркетингди бириктиребиз.',
      startProject: 'Баштоо',
      ourCases: 'Биздин кейстер',
      whatsapp: 'Whatsapp-ка жазуу',
    },
    services: {
      label: 'Zero Digital Компетенциялары',
      title: 'Биздин кызматтар',
      items: [
        {
          id: '1',
          title: 'AI Чечимдер',
          description: 'Бизнес-процесстерге жасалма интеллектти киргизүү. Акылдуу чат-боттор, кардарларды колдоону автоматташтыруу, маалыматтарды анализдөө.',
          price: '130,000 с баштап',
          timeline: '3-6 жума',
        },
        {
          id: '2',
          title: 'IT Иштеп чыгуу',
          description: 'Жогорку жүктөмдүү веб-сервистерди, мобилдик тиркемелерди (iOS/Android) жана корпоративдик программаларды түзүү.',
          price: '170,000 с баштап',
          timeline: '4-8 жума',
        },
        {
          id: '3',
          title: 'Digital Маркетинг',
          description: 'Комплекстүү маркетинг стратегиялары. SMM, таргеттелген жарнама, контексттик жарнама жана SEO-оптимизация.',
          price: '70,000 с баштап',
          timeline: 'Ай сайын',
        },
        {
          id: '4',
          title: 'Дизайн & Брендинг',
          description: 'UI/UX интерфейс дизайны, логотиптерди жана брендбуктарды түзүү. Биз маанилерди саткан жана эсте калган визуалдык формага таңгактайбыз.',
          price: '85,000 с баштап',
          timeline: '2-5 жума',
        },
        {
          id: '5',
          title: 'Motion & Production',
          description: 'Анимациялык роликтер, 3D графика жана жарнама үчүн видео өндүрүш. Аудиториянын көңүлүн бурган динамикалуу контент түзөбүз.',
          price: '50,000 с баштап',
          timeline: '1-3 жума',
        },
        {
          id: '6',
          title: 'IT Консалтинг',
          description: 'Техникалык аудит жана кеңеш берүү. Туура технологиялык стекти тандоого жана инфраструктураны оптималдаштырууга жардам беребиз.',
          price: '35,000 с баштап',
          timeline: '1-2 жума',
        },
      ],
      timelineLabel: 'Аткаруу мөөнөтү',
      budgetLabel: 'Бюджет',
      orderBtn: 'Кызматты буюртма кылуу',
    },
    work: {
      title: 'Ишке ашкан долбоорлор',
      subtitle: '9 өлкөдөн келген кардарлардын ишеними, жергиликтүү бизнестерден эл аралык компанияларга чейин',
      clientLabel: 'Кардар',
      categoryLabel: 'Категория',
      viewCase: 'Кейсти көрүү',
      viewAll: 'Бардык долбоорлор',
      items: [
         {
            id: '1',
            title: 'Zeroflow',
            category: 'Веб-продукт',
            description: 'ZeroFlow үчүн минималисттик focus веб-продуктунун дизайнын жана бренд тажрыйбасын иштеп чыгуу',
          },
          {
            id: '2',
            title: 'Jegendei Boldum',
            category: 'Арт-дирекшн',
            description: 'Музыкалык долбоор үчүн визуалдык жасалга жана мукаба дизайны',
          },
          {
            id: '3',
            title: 'Brand Identity',
            category: 'Логотип',
            description: 'Уникалдуу стиль, логотип жана бренд-айдентика түзүү',
          },
      ]
    },
    reviews: {
      title: 'Кардарлардын ой-пикирлери',
      subtitle: 'Биз менен кызматташуу тууралуу эмне дешет',
      items: [
        {
          id: '1',
          author: 'Азамат К.',
          role: 'CEO, Logistics Co',
          text: 'AI-ботту колдоо кызматыбызга киргизүү операторлордун жүгүн 40% га кыскартты. Zero Digital командасы баарын тез жана так аткарды.',
          rating: 5
        },
        {
          id: '2',
          author: 'Елена С.',
          role: 'Маркетинг директору',
          text: 'Ребрендинг жана жаңы сайт буюртма кылганбыз. Жыйынтык күткөндөн ашып түштү — конверсия ишке киргизгенден кийинки биринчи айда эле өстү.',
          rating: 5
        },
        {
          id: '3',
          author: 'Мурат Б.',
          role: 'Негиздөөчү, EdTech Startup',
          text: 'Мыкты техникалык экспертиза. Мобилдик тиркеменин MVP версиясын кыска мөөнөттө иштеп чыгышты, бул бизге биринчи инвестицияларды тартууга жардам берди.',
          rating: 5
        }
      ]
    },
    process: {
      teamTitle: 'Zero Digital командасы —\nжаңы муундун эксперттери',
      stepsTitle: 'Иш этаптары',
      steps: [
        'Zero-го кайрылуу',
        'Брифинг жана анализ',
        'Стратегия жана смета',
        'Келишим түзүү',
        'Изилдөө жана концепция',
        'Структураны иштеп чыгуу',
        'Дизайн жана прототиптөө',
        'Иштеп чыгуу жана тесттер',
        'Долбоордун релизи',
        'Жабуу документтери',
        'Колдоо жана өнүктүрүү',
      ],
      roles: {
        strategy: 'Стратегия & AI',
        marketing: 'Маркетинг',
        dev: 'Иштеп чыгуу',
        design: 'Дизайн',
      }
    },
    planner: {
      badge: 'AI Долбоорду Баалоо',
      title: 'AI менен эсептөө',
      subtitle: 'Идеяңызды сүрөттөп бериңиз, биздин AI алдын ала бриф түзүп, технологияларды тандап, MVP мөөнөтүн баалайт.',
      placeholder: 'Мисалы: AR менен эмерек сатуучу маркетплейс...',
      btnGenerate: 'Бриф түзүү',
      btnGenerating: 'Анализ жүрүүдө...',
      resultTitle: 'Анализ жыйынтыгы',
      restart: 'Кайра баштоо',
      summary: 'Кыскача мазмуну',
      stack: 'Технологиялар',
      timeline: 'MVP Мөөнөтү',
      estimation: 'Алдын ала баалоо',
      features: 'Негизги функциялар',
      whatsappBtn: 'Брифти WhatsApp-ка жөнөтүү',
    },
    contact: {
      title: 'Трансформацияны\n',
      titleAccent: 'баштоого даярсызбы?',
      subtitle: 'Форманы толтуруңуз, Zero Digital командасы сиз менен байланышып, деталдарды талкуулайт.',
      nameLabel: 'Сиздин атыңыз',
      namePlaceholder: 'Атыңыз',
      phoneLabel: 'Телефон номери',
      methodLabel: 'Байланышуу ыкмасы?',
      methods: {
        whatsapp: 'Whatsapp',
        telegram: 'Telegram',
      },
      submit: 'Өтүнмө жөнөтүү',
      fillPrompt: 'Маалыматтарды толтуруңуз',
      disclaimer: 'Баскычты басуу менен сиз билдирүү жөнөтүү үчүн WhatsApp-ка өтөсиз.',
      contactUs: 'Биз менен байланышуу',
      socials: 'Социалдык тармактар',
      footer: '© 2024 Zero Digital. Бардык укуктар корголгон.',
      links: {
          privacy: 'Купуялуулук саясаты',
          terms: 'Колдонуу шарттары'
      }
    },
    legal: {
        privacyTitle: "Купуялуулук саясаты",
        privacyContent: [
            "1. Киришүү. Zero Digital сиздин купуялуулугуңузду сыйлайт жана жеке маалыматыңызды коргоого умтулат. Бул Саясат биздин маалыматты кантип чогултуп, колдонуп жана иштеп чыгарыбызды сүрөттөйт.",
            "2. Маалымат чогултуу. Биз сиз байланыш формалары аркылуу ыктыярдуу түрдө берген маалыматтарды гана чогултабыз: атыңыз жана телефон номериңиз. Бул маалыматтар сиз менен байланышуу жана долбоорду талкуулоо үчүн керек.",
            "3. Маалыматтарды колдонуу. Сиздин маалыматыңыз төмөнкү максаттарда гана колдонулат: сиздин суроолоруңузга жооп берүү, консультация берүү жана коммерциялык сунуштарды даярдоо. Биз маалыматтарыңызды спам үчүн колдонбойбуз.",
            "4. Маалыматтарды коргоо. Биз сиздин жеке маалыматыңызды уруксатсыз кирүүдөн коргоо үчүн бардык зарыл техникалык чараларды көрөбүз. Биз маалыматтарыңызды үчүнчү жактарга бербейбиз жана сатпайбыз.",
            "5. Биз менен байланышуу. Эгерде сизде маалыматтарыңызды колдонуу боюнча суроолор болсо, биз менен zerodigital.tm.info@gmail.com дареги аркылуу байланышсаңыз болот."
        ],
        termsTitle: "Колдонуу шарттары",
        termsContent: [
            "1. Жалпы жоболор. Zero Digital сайтына кош келиңиз. Бул сайтты колдонуу менен, сиз төмөнкү колдонуу шарттарын аткарууга макулдугуңузду билдиресиз. Эгер макул болбосоңуз, сураныч, биздин сайтты колдонбоңуз.",
            "2. Интеллектуалдык менчик. Бул сайттагы бардык мазмун, анын ичинде текст, графика, логотиптер, сүрөттөр жана программалык код Zero Digital'дын менчиги болуп саналат жана автордук укук мыйзамдары менен корголот.",
            "3. Кызматтар. Zero Digital AI иштеп чыгуу, IT, маркетинг жана дизайн тармагында кызматтарды көрсөтөт. Сайттагы кызматтардын сүрөттөлүшү маалыматтык мүнөзгө ээ жана ачык оферта болуп саналбайт.",
            "4. Жоопкерчиликти чектөө. Биз сайттагы маалыматтын актуалдуу болушуна аракет кылабыз, бирок анын толук тактыгына кепилдик бербейбиз. Zero Digital сайтты колдонуудан келип чыккан ар кандай зыян үчүн жоопкерчилик тартпайт.",
            "5. Шарттарды өзгөртүү. Биз бул шарттарды каалаган убакта алдын ала эскертүүсуз жаңылоо укугун өзүбүздө калтырабыз. Өзгөртүүлөр киргизилгенден кийин сайтты колдонууну улантуу сиздин алар менен макул экениңизди билдирет."
        ]
    }
  }
};
