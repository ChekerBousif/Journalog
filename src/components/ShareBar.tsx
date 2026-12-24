import React, { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import type { Language } from '../types';
import { t, UI_COPY } from '../lib/i18n';

interface ShareBarProps {
  title: string;
  url: string;
  lang: Language;
}

export const ShareBar: React.FC<ShareBarProps> = ({ title, url, lang }) => {
  const [copied, setCopied] = useState(false);

  const facebookShare = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  const xShare = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;
  const whatsappShare = `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-4 border-t border-b border-[#E4E4E5] py-4">
      <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#5A5D61]">
        <Share2 className="h-3.5 w-3.5" />
        {t(lang, UI_COPY.labels.share.ar, UI_COPY.labels.share.fr)}
      </span>
      <a
        href={facebookShare}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs font-medium text-[#1C1C1C] hover:text-[#ED1C2E] transition-colors whitespace-nowrap"
      >
        Facebook
      </a>
      <span className="text-[#96999D]" aria-hidden="true">·</span>
      <a
        href={xShare}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs font-medium text-[#1C1C1C] hover:text-[#ED1C2E] transition-colors whitespace-nowrap"
      >
        X
      </a>
      <span className="text-[#96999D]" aria-hidden="true">·</span>
      <a
        href={whatsappShare}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs font-medium text-[#1C1C1C] hover:text-[#ED1C2E] transition-colors whitespace-nowrap"
      >
        WhatsApp
      </a>
      <span className="text-[#96999D]" aria-hidden="true">·</span>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C1C1C] hover:text-[#ED1C2E] transition-colors whitespace-nowrap cursor-pointer"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-[#ED1C2E]" /> : <Copy className="h-3.5 w-3.5" />}
        {copied
          ? t(lang, UI_COPY.labels.copied.ar, UI_COPY.labels.copied.fr)
          : t(lang, UI_COPY.labels.copyLink.ar, UI_COPY.labels.copyLink.fr)}
      </button>
    </div>
  );
};
