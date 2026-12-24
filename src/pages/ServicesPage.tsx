import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Language, ServiceItem } from '../types';
import { t, UI_COPY } from '../lib/i18n';
import { EditorialCover } from '../components/EditorialCover';

interface ServicesPageProps {
  lang: Language;
  services: ServiceItem[];
  onNavigate: (path: string) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({ lang, services, onNavigate }) => {
  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <div>
      <section className="bg-[#1C1C1C] text-white border-b border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <p className="text-xs font-semibold tracking-wider text-[#ED1C2E] mb-4">
            {t(lang, UI_COPY.home.servicesKicker.ar, UI_COPY.home.servicesKicker.fr)}
          </p>
          <h1 className="font-editorial-display text-4xl sm:text-5xl font-bold text-white text-balance mb-5">
            {t(lang, UI_COPY.nav.services.ar, UI_COPY.nav.services.fr)}
          </h1>
          <p className="text-base sm:text-lg text-[#C7C9CC] max-w-2xl leading-relaxed">
            {t(lang, UI_COPY.home.servicesNote.ar, UI_COPY.home.servicesNote.fr)}
          </p>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((srv, idx) => (
              <article
                key={srv.id}
                className="border border-[#E4E4E5] bg-white flex flex-col transition-colors hover:border-[#1C1C1C]"
              >
                <EditorialCover
                  src={srv.image}
                  alt={t(lang, srv.title_ar, srv.title_fr)}
                  lang={lang}
                  variant={idx % 2 === 0 ? 'dark' : 'light'}
                  indexLabel={String(idx + 1).padStart(2, '0')}
                  categoryLabel={t(lang, 'خدمة إعلامية', 'SERVICE MÉDIA')}
                  aspectClass="aspect-[4/3]"
                />
                <div className="p-6 flex-1 flex flex-col space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="tabular-nums font-semibold text-[#ED1C2E]">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span className={srv.confirmed ? 'text-[#1C1C1C] font-semibold' : 'text-[#96999D]'}>
                      {srv.confirmed
                        ? t(lang, UI_COPY.labels.confirmedService.ar, UI_COPY.labels.confirmedService.fr)
                        : t(lang, UI_COPY.labels.pendingConfirmation.ar, UI_COPY.labels.pendingConfirmation.fr)}
                    </span>
                  </div>
                  <h2 className="font-editorial-display text-xl font-bold text-[#1C1C1C] leading-snug">
                    {t(lang, srv.title_ar, srv.title_fr)}
                  </h2>
                  <p className="text-sm leading-relaxed text-[#5A5D61] flex-1">
                    {t(lang, srv.summary_ar, srv.summary_fr)}
                  </p>
                  {t(lang, srv.description_ar, srv.description_fr) && (
                    <p className="text-xs leading-relaxed text-[#96999D]">
                      {t(lang, srv.description_ar, srv.description_fr)}
                    </p>
                  )}
                  <div className="pt-4 border-t border-[#E4E4E5]">
                    <a
                      href="/contact"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('/contact');
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C1C1C] hover:text-[#ED1C2E] transition-colors"
                    >
                      <span>{t(lang, UI_COPY.labels.learnMore.ar, UI_COPY.labels.learnMore.fr)}</span>
                      <Arrow className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
