import React, { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const LanguageSelector = () => {
  const { language, setLanguage, currentSymbol, supportedLanguages, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('touchstart', handleOutsideClick);
    }

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <div className="relative inline-block text-left" ref={containerRef}>
      <button
        type="button"
        id="farmer-language-selector-btn"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={t('common.selectLanguage', 'Select Language')}
        className="flex items-center gap-1.5 bg-emerald-800/90 hover:bg-emerald-800 text-white px-2.5 py-1.5 rounded-lg border border-emerald-600 text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent select-none cursor-pointer"
      >
        <Globe className="h-4 w-4 text-emerald-200 shrink-0" aria-hidden="true" />
        <span className="font-bold text-xs sm:text-sm tracking-wide min-w-[1.2rem] text-center">
          {currentSymbol} • EN / ಕ / हि / മ
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-emerald-200 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''
            }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-labelledby="farmer-language-selector-btn"
          className="absolute right-0 mt-2 w-44 bg-white rounded-xl shadow-xl border border-gray-100 py-1.5 z-50 focus:outline-none animate-in fade-in zoom-in-95"
        >
          <div className="px-3 py-1 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100 mb-1">
            {t('common.selectLanguage', 'Select Language')}
          </div>
          {supportedLanguages.map((lang) => {
            const isSelected = language === lang.code;
            return (
              <button
                key={lang.code}
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  setLanguage(lang.code);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 text-sm text-left transition cursor-pointer ${isSelected
                  ? 'bg-emerald-50 text-emerald-800 font-bold'
                  : 'text-gray-700 hover:bg-gray-50'
                  }`}
              >
                <span className="flex items-center gap-2">
                  <span className="w-5 text-center text-xs font-semibold text-gray-400">
                    {lang.symbol}
                  </span>
                  <span>{lang.label}</span>
                </span>
                {isSelected && <Check className="h-4 w-4 text-emerald-700 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default LanguageSelector;