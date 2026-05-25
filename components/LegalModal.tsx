
import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  content: string[];
}

const LegalModal: React.FC<LegalModalProps> = ({ isOpen, onClose, title, content }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 transition-colors duration-300">
      <div 
        className="absolute inset-0 bg-neutral-100/80 dark:bg-neutral-950/90 backdrop-blur-md transition-opacity" 
        onClick={onClose}
      ></div>
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#0a0a0a] border border-neutral-200 dark:border-white/10 rounded-2xl shadow-2xl flex flex-col max-h-[85vh] animate-slide-up overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-neutral-100 dark:border-white/5 bg-white dark:bg-[#0a0a0a] rounded-t-2xl z-10">
          <h3 className="text-xl md:text-2xl font-bold text-neutral-900 dark:text-white tracking-tight">{title}</h3>
          <button 
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors p-1 hover:bg-neutral-100 dark:hover:bg-white/10 rounded-full"
          >
            <X size={24} />
          </button>
        </div>
        
        <div className="p-6 md:p-8 overflow-y-auto">
          <div className="space-y-6 text-neutral-600 dark:text-neutral-300 leading-relaxed text-sm md:text-base">
            {content.map((paragraph, index) => (
              <p key={index} className={paragraph.startsWith('•') ? 'pl-4' : ''}>
                {paragraph}
              </p>
            ))}
          </div>
        </div>
        
        <div className="p-6 border-t border-neutral-100 dark:border-white/5 bg-white dark:bg-[#0a0a0a] rounded-b-2xl z-10">
            <button 
                onClick={onClose}
                className="w-full bg-neutral-900 dark:bg-white text-white dark:text-black font-bold py-3.5 rounded-lg hover:bg-orange-500 dark:hover:bg-orange-500 dark:hover:text-white transition-all duration-300"
            >
                OK
            </button>
        </div>
      </div>
    </div>
  );
};

export default LegalModal;
