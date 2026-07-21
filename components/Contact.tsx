
import React, { useState } from 'react';
import { Send, Phone, Mail, Instagram, MessageCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import LegalModal from './LegalModal';

const countries = [
  { code: '+996', flag: '🇰🇬', label: 'KG', placeholder: '(555) 123-456' },
  { code: '+7', flag: '🇷🇺', label: 'RU', placeholder: '(999) 123-45-67' },
  { code: '+7', flag: '🇰🇿', label: 'KZ', placeholder: '(701) 123-45-67' },
  { code: '+90', flag: '🇹🇷', label: 'TR', placeholder: '(505) 123-45-67' },
  { code: '+998', flag: '🇺🇿', label: 'UZ', placeholder: '(90) 123-45-67' },
  { code: '+971', flag: '🇦🇪', label: 'AE', placeholder: '(50) 123-4567' },
  { code: '+1', flag: '🇺🇸', label: 'US', placeholder: '(202) 555-0123' },
  { code: '+44', flag: '🇬🇧', label: 'GB', placeholder: '(7911) 123456' },
];

const Contact: React.FC = () => {
  const { t, language } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    method: 'Whatsapp'
  });
  
  const [selectedCountry, setSelectedCountry] = useState('KG'); // Default to KG (+996)
  
  const [legalModal, setLegalModal] = useState<{ isOpen: boolean; type: 'privacy' | 'terms' | null }>({
    isOpen: false,
    type: null
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const getWhatsAppUrl = () => {
    const { name, phone, method } = formData;
    const activeCountry = countries.find(c => c.label === selectedCountry) || countries[0];
    const fullPhone = `${activeCountry.code} ${phone}`;
    const message = `👋 Здравствуйте! Меня зовут ${name}. \n📱 Мой телефон: ${fullPhone}. \n💬 Удобно связаться через: ${method}. \n\nХочу обсудить проект с Zero Digital.`;
    return `https://wa.me/905015515482?text=${encodeURIComponent(message)}`;
  };

  const isValid = formData.name.trim().length > 0 && formData.phone.trim().length > 0;

  const openLegalModal = (type: 'privacy' | 'terms') => {
    setLegalModal({ isOpen: true, type });
  };

  const closeLegalModal = () => {
    setLegalModal({ isOpen: false, type: null });
  };

  return (
    <section id="contact" className="py-32 bg-white dark:bg-neutral-950 border-t border-neutral-100 dark:border-neutral-900 relative overflow-hidden transition-colors duration-300">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-orange-500/5 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="max-w-[1400px] mx-auto px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24">
            
            <div>
                <h2 className="text-5xl md:text-6xl font-bold tracking-tighter mb-8 leading-tight text-neutral-900 dark:text-white">
                    {t.contact.title}
                    <span className="text-orange-500">{t.contact.titleAccent}</span>
                </h2>
                <p className="text-neutral-500 dark:text-neutral-400 text-lg mb-12 max-w-md">
                    {t.contact.subtitle}
                </p>

                <div className="space-y-8 max-w-lg glass-card p-8 rounded-2xl border border-neutral-200 dark:border-white/5 shadow-sm dark:shadow-none">
                    <div className="group">
                        <label className="block text-neutral-400 dark:text-neutral-500 text-xs uppercase tracking-wider mb-2 group-focus-within:text-orange-500 transition-colors">{t.contact.nameLabel}</label>
                        <input 
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className="w-full bg-transparent border-b border-neutral-200 dark:border-neutral-700 py-3 text-xl focus:outline-none focus:border-orange-500 transition-colors placeholder-neutral-300 dark:placeholder-neutral-800 text-neutral-900 dark:text-white"
                            placeholder={t.contact.namePlaceholder}
                        />
                    </div>

                    <div className="group">
                        <label className="block text-neutral-400 dark:text-neutral-500 text-xs uppercase tracking-wider mb-2 group-focus-within:text-orange-500 transition-colors">{t.contact.phoneLabel}</label>
                        <div className="flex items-center gap-2 border-b border-neutral-200 dark:border-neutral-700 focus-within:border-orange-500 transition-colors">
                            <select 
                                value={selectedCountry}
                                onChange={(e) => setSelectedCountry(e.target.value)}
                                className="bg-transparent text-xl py-3 focus:outline-none cursor-pointer text-neutral-900 dark:text-white appearance-none pr-1"
                            >
                                {countries.map(c => (
                                    <option key={c.label} className="bg-white dark:bg-neutral-900" value={c.label}>
                                        {c.flag} {c.code}
                                    </option>
                                ))}
                            </select>
                            <span className="text-neutral-300 dark:text-neutral-700 text-lg">|</span>
                            <input 
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                className="w-full bg-transparent py-3 text-xl focus:outline-none text-neutral-900 dark:text-white placeholder-neutral-300 dark:placeholder-neutral-800"
                                placeholder={countries.find(c => c.label === selectedCountry)?.placeholder}
                            />
                        </div>
                    </div>

                    <div className="group relative">
                        <label className="block text-neutral-400 dark:text-neutral-500 text-xs uppercase tracking-wider mb-2 group-focus-within:text-orange-500 transition-colors">{t.contact.methodLabel}</label>
                         <select 
                            name="method"
                            value={formData.method}
                            onChange={handleChange}
                            className="w-full bg-transparent border-b border-neutral-200 dark:border-neutral-700 py-3 text-xl focus:outline-none focus:border-orange-500 transition-colors appearance-none text-neutral-900 dark:text-white cursor-pointer"
                         >
                            <option className="bg-white dark:bg-neutral-900" value="Whatsapp">{t.contact.methods.whatsapp}</option>
                            <option className="bg-white dark:bg-neutral-900" value="Telegram">{t.contact.methods.telegram}</option>
                         </select>
                         <div className="absolute right-0 bottom-5 pointer-events-none text-neutral-400 dark:text-neutral-500">▼</div>
                    </div>

                    <div className="pt-4">
                        {isValid ? (
                             <a 
                                href={getWhatsAppUrl()}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full bg-neutral-900 dark:bg-white text-white dark:text-black text-lg font-bold py-5 rounded-lg hover:bg-orange-500 dark:hover:bg-orange-500 dark:hover:text-white transition-all duration-300 flex items-center justify-center gap-2 group cursor-pointer z-20"
                             >
                                {t.contact.submit} <Send size={20} className="group-hover:translate-x-1 transition-transform" />
                            </a>
                        ) : (
                            <button 
                                disabled
                                className="w-full bg-neutral-100 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-500 text-lg font-bold py-5 rounded-lg cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {t.contact.fillPrompt} <Send size={20} />
                            </button>
                        )}
                       
                        <p className="text-neutral-400 dark:text-neutral-500 text-xs mt-4 text-center">
                            {t.contact.disclaimer}
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex flex-col justify-between h-full pt-4 lg:pl-12">
                <div className="space-y-16">
                    <div className="space-y-6">
                        <h4 className="text-neutral-400 dark:text-neutral-500 uppercase tracking-widest text-sm font-semibold">{t.contact.contactUs}</h4>
                        
                        <a href="tel:+905015515482" className="block group cursor-pointer z-20">
                            <div className="flex items-center gap-4 mb-2">
                                <div className="w-10 h-10 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center group-hover:bg-orange-500 transition-colors text-neutral-900 dark:text-white">
                                    <Phone size={18} />
                                </div>
                                <span className="text-3xl md:text-4xl font-bold text-neutral-900 dark:text-white group-hover:text-orange-500 transition-colors">
                                    +90 501 551 54 82
                                </span>
                            </div>
                        </a>
                        
                        <a href="mailto:zerodigital.tm.info@gmail.com" className="block group cursor-pointer z-20">
                             <div className="flex items-center gap-4 mb-2">
                                <div className="w-10 h-10 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center group-hover:bg-orange-500 transition-colors text-neutral-900 dark:text-white">
                                    <Mail size={18} />
                                </div>
                                <span className="text-xl md:text-2xl font-medium text-neutral-600 dark:text-neutral-300 group-hover:text-black dark:group-hover:text-white transition-colors">
                                    zerodigital.tm.info@gmail.com
                                </span>
                            </div>
                        </a>
                    </div>

                    <div className="space-y-6">
                        <h4 className="text-neutral-400 dark:text-neutral-500 uppercase tracking-widest text-sm font-semibold">{t.contact.socials}</h4>
                        <div className="flex flex-wrap gap-4">
                            <a 
                                href="https://wa.me/905015515482" 
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-3 px-6 py-4 bg-neutral-100 dark:bg-neutral-900 text-neutral-900 dark:text-white rounded-lg hover:bg-[#25D366] hover:text-white transition-colors group cursor-pointer z-20"
                            >
                                <MessageCircle size={24} />
                                <span className="font-medium">Whatsapp</span>
                            </a>
                            <a 
                                href="https://www.instagram.com/zero.digital.tm/" 
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-3 px-6 py-4 bg-neutral-100 dark:bg-neutral-900 text-neutral-900 dark:text-white rounded-lg hover:bg-gradient-to-r hover:from-purple-500 hover:to-pink-500 hover:text-white transition-all group cursor-pointer z-20"
                            >
                                <Instagram size={24} />
                                <span className="font-medium">Instagram</span>
                            </a>
                            <a 
                                href="https://t.me/+905015515482" 
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-3 px-6 py-4 bg-neutral-100 dark:bg-neutral-900 text-neutral-900 dark:text-white rounded-lg hover:bg-[#229ED9] hover:text-white transition-colors group cursor-pointer z-20"
                            >
                                <Send size={24} />
                                <span className="font-medium">Telegram</span>
                            </a>
                        </div>
                    </div>
                </div>

                <div className="mt-24 lg:mt-0 pt-8 border-t border-neutral-100 dark:border-neutral-800 text-neutral-400 dark:text-neutral-500 text-sm flex flex-col md:flex-row justify-between items-center">
                    <p>{t.contact.footer}</p>
                    <div className="flex gap-6 mt-4 md:mt-0">
                        <button 
                            onClick={() => openLegalModal('privacy')}
                            className="hover:text-neutral-900 dark:hover:text-white transition-colors"
                        >
                            {t.contact.links?.privacy || 'Privacy Policy'}
                        </button>
                        <button 
                            onClick={() => openLegalModal('terms')}
                            className="hover:text-neutral-900 dark:hover:text-white transition-colors"
                        >
                            {t.contact.links?.terms || 'Terms of Service'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
      </div>
      
      <LegalModal 
        isOpen={legalModal.isOpen}
        onClose={closeLegalModal}
        title={legalModal.type === 'privacy' ? t.legal.privacyTitle : t.legal.termsTitle}
        content={legalModal.type === 'privacy' ? t.legal.privacyContent : t.legal.termsContent}
      />
    </section>
  );
};

export default Contact;
