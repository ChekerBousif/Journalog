import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Language, MediaItem } from '../types';
import { t, UI_COPY } from '../lib/i18n';

interface LightboxProps {
  items: MediaItem[];
  activeIndex: number | null;
  lang: Language;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export const Lightbox: React.FC<LightboxProps> = ({
  items,
  activeIndex,
  lang,
  onClose,
  onChangeIndex,
}) => {
  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        const delta = lang === 'ar' ? -1 : 1;
        onChangeIndex((activeIndex + delta + items.length) % items.length);
      }
      if (e.key === 'ArrowLeft') {
        const delta = lang === 'ar' ? 1 : -1;
        onChangeIndex((activeIndex + delta + items.length) % items.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeIndex, items.length, lang, onClose, onChangeIndex]);

  if (activeIndex === null || !items[activeIndex]) return null;
  const item = items[activeIndex];
  const caption = t(lang, item.caption_ar, item.caption_fr);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#111111]/95 p-4 sm:p-8 text-white"
      role="dialog"
      aria-modal="true"
      aria-label={caption || 'Photo'}
      onClick={onClose}
    >
      <div className="flex items-center justify-between gap-4">
        <span className="text-xs tabular-nums text-[#96999D]">
          {activeIndex + 1} / {items.length}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-white/20 text-white transition-colors hover:bg-[#ED1C2E] hover:border-[#ED1C2E] cursor-pointer"
          aria-label={t(lang, UI_COPY.nav.close.ar, UI_COPY.nav.close.fr)}
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div
        className="relative my-auto flex items-center justify-center gap-4 py-4"
        onClick={(e) => e.stopPropagation()}
      >
        {items.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex - 1 + items.length) % items.length)}
            className="hidden sm:inline-flex min-h-[48px] min-w-[48px] items-center justify-center border border-white/20 text-white transition-colors hover:bg-white hover:text-[#1C1C1C] cursor-pointer"
            aria-label="Previous"
          >
            {lang === 'ar' ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
          </button>
        )}

        <img
          src={item.url}
          alt={caption || 'Journalog photography'}
          referrerPolicy="no-referrer"
          className="max-h-[75vh] max-w-full object-contain"
        />

        {items.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
            className="hidden sm:inline-flex min-h-[48px] min-w-[48px] items-center justify-center border border-white/20 text-white transition-colors hover:bg-white hover:text-[#1C1C1C] cursor-pointer"
            aria-label="Next"
          >
            {lang === 'ar' ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/15 pt-4">
        <p className="text-sm text-white/90 text-center sm:text-start">{caption}</p>
        {items.length > 1 && (
          <div className="flex sm:hidden items-center gap-3">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChangeIndex((activeIndex - 1 + items.length) % items.length);
              }}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-white/25 cursor-pointer"
            >
              {lang === 'ar' ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChangeIndex((activeIndex + 1) % items.length);
              }}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-white/25 cursor-pointer"
            >
              {lang === 'ar' ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
