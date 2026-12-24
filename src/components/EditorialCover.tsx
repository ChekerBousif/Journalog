import React, { useState } from 'react';
import type { Language } from '../types';
import { t, UI_COPY } from '../lib/i18n';
import { isValidDisplayUrl } from '../lib/media';

interface EditorialCoverProps {
  src?: string;
  alt: string;
  lang: Language;
  variant?: 'dark' | 'light' | 'accent';
  indexLabel?: string;
  categoryLabel?: string;
  isDemo?: boolean;
  aspectClass?: string;
  className?: string;
}

/**
 * Displays the authentic uploaded/linked photograph when present.
 * When no photo has been uploaded yet (e.g., demonstration entries) or if an external URL fails to load,
 * renders a sharp art-directed editorial proof frame in Journalog's black / white / red / grey palette.
 */
export const EditorialCover: React.FC<EditorialCoverProps> = ({
  src,
  alt,
  lang,
  variant = 'dark',
  indexLabel,
  categoryLabel,
  isDemo = false,
  aspectClass = 'aspect-[16/10]',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src && isValidDisplayUrl(src) && !failed);

  if (showImage) {
    return (
      <div className={`relative overflow-hidden bg-[#1C1C1C] ${aspectClass} ${className}`}>
        <img
          src={src}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const bgClass =
    variant === 'light'
      ? 'bg-[#F4F4F4] text-[#1C1C1C] border border-[#E4E4E5]'
      : variant === 'accent'
      ? 'bg-[#1C1C1C] text-white'
      : 'bg-[#1C1C1C] text-white';

  const ruleColor = variant === 'light' ? 'bg-[#1C1C1C]/15' : 'bg-white/15';
  const mutedColor = variant === 'light' ? 'text-[#5A5D61]' : 'text-[#96999D]';

  return (
    <div
      className={`relative overflow-hidden select-none flex flex-col justify-between p-5 sm:p-6 ${bgClass} ${aspectClass} ${className}`}
      role="img"
      aria-label={alt}
    >
      {/* Subtle editorial viewfinder registration marks */}
      <div className="pointer-events-none absolute inset-3">
        <span className={`absolute top-0 start-0 h-3 w-[1px] ${ruleColor}`} />
        <span className={`absolute top-0 start-0 h-[1px] w-3 ${ruleColor}`} />
        <span className={`absolute top-0 end-0 h-3 w-[1px] ${ruleColor}`} />
        <span className={`absolute top-0 end-0 h-[1px] w-3 ${ruleColor}`} />
        <span className={`absolute bottom-0 start-0 h-3 w-[1px] ${ruleColor}`} />
        <span className={`absolute bottom-0 start-0 h-[1px] w-3 ${ruleColor}`} />
        <span className={`absolute bottom-0 end-0 h-3 w-[1px] ${ruleColor}`} />
        <span className={`absolute bottom-0 end-0 h-[1px] w-3 ${ruleColor}`} />
      </div>

      {/* Top row: quiet unboxed editorial index */}
      <div className="relative z-10 flex items-center justify-between gap-4 text-[11px] font-medium tracking-wide">
        <span className={mutedColor}>{categoryLabel || t(lang, 'جورنالوڨ', 'JOURNALOG')}</span>
        {indexLabel && <span className="tabular-nums text-[#ED1C2E]">{indexLabel}</span>}
      </div>

      {/* Center geometric press motif */}
      <div className="relative z-10 my-auto flex flex-col items-start gap-3 py-4">
        <div className="h-[2px] w-10 bg-[#ED1C2E]" />
        <p className={`text-xs leading-relaxed max-w-[30ch] ${mutedColor}`}>
          {isDemo
            ? t(lang, UI_COPY.labels.demo.ar, UI_COPY.labels.demo.fr)
            : t(lang, UI_COPY.labels.photoPlaceholderNote.ar, UI_COPY.labels.photoPlaceholderNote.fr)}
        </p>
      </div>

      {/* Bottom press mark */}
      <div className="relative z-10 flex items-center justify-between text-[11px]">
        <span className="font-semibold tracking-wider text-current/80">
          {t(lang, 'جورنالوڨ · أرشيف التحرير', 'JOURNALOG · ARCHIVE')}
        </span>
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="opacity-45"
        >
          <rect x="3" y="5" width="18" height="14" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="9" cy="10" r="1.5" fill="#ED1C2E" />
          <path d="M5 17L10 12L14 15L17 12L20 17" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </div>
    </div>
  );
};
