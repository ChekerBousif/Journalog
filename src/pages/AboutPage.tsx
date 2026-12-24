import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Language, SiteSettings } from '../types';
import { BRAND_DESCRIPTION_AR, BRAND_DESCRIPTION_FR, t, UI_COPY } from '../lib/i18n';

interface AboutPageProps {
  lang: Language;
  settings: SiteSettings;
  onNavigate: (path: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ lang, settings, onNavigate }) => {
  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight;
  const sections = [
    {
      index: '01',
      title: t(lang, UI_COPY.about.missionTitle.ar, UI_COPY.about.missionTitle.fr),
      body: t(lang, UI_COPY.about.missionBody.ar, UI_COPY.about.missionBody.fr),
    },
    {
      index: '02',
      title: t(lang, UI_COPY.about.visionTitle.ar, UI_COPY.about.visionTitle.fr),
      body: t(lang, UI_COPY.about.visionBody.ar, UI_COPY.about.visionBody.fr),
    },
    {
      index: '03',
      title: t(lang, UI_COPY.about.approachTitle.ar, UI_COPY.about.approachTitle.fr),
      body: t(lang, UI_COPY.about.approachBody.ar, UI_COPY.about.approachBody.fr),
    },
    {
      index: '04',
      title: t(lang, UI_COPY.about.commitmentTitle.ar, UI_COPY.about.commitmentTitle.fr),
      body: t(lang, UI_COPY.about.commitmentBody.ar, UI_COPY.about.commitmentBody.fr),
    },
  ];

  return (
    <div>
      {/* Dark Masthead Banner */}
      <section className="bg-[#1C1C1C] text-white border-b border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <p className="text-xs font-semibold tracking-wider text-[#ED1C2E] mb-4">
            جورنالوڨ | JOURNALOG
          </p>
          <h1 className="font-editorial-display text-4xl sm:text-5xl font-bold text-white text-balance">
            {t(lang, UI_COPY.about.title.ar, UI_COPY.about.title.fr)}
          </h1>
        </div>
      </section>

      {/* Who We Are */}
      <section className="bg-white border-b border-[#E4E4E5]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <div className="bg-[#1C1C1C] p-8 border border-[#1C1C1C]">
                <img
                  src={settings.logoUrl || '/assets/aistudio/f1_a048c3f2.jpg'}
                  alt="جورنالوڨ | JOURNALOG"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-contain max-h-[240px] mx-auto"
                />
              </div>
            </div>
            <div className="lg:col-span-7 space-y-6">
              <h2 className="font-editorial-display text-3xl font-bold text-[#1C1C1C]">
                {t(lang, UI_COPY.about.whoTitle.ar, UI_COPY.about.whoTitle.fr)}
              </h2>
              <p className="text-lg leading-[1.9] text-[#1C1C1C]">
                {t(lang, BRAND_DESCRIPTION_AR, BRAND_DESCRIPTION_FR)}
              </p>
              <div className="pt-4 border-t border-[#E4E4E5]">
                <p className="text-xs font-medium text-[#5A5D61] mb-2">
                  {t(lang, 'النص باللغة الفرنسية', 'Version originale en arabe')}
                </p>
                <p
                  dir={lang === 'ar' ? 'ltr' : 'rtl'}
                  className="text-sm leading-relaxed text-[#5A5D61]"
                >
                  {lang === 'ar' ? BRAND_DESCRIPTION_FR : BRAND_DESCRIPTION_AR}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four Editorial Pillars */}
      <section className="bg-[#F7F7F7] border-b border-[#E4E4E5]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[#E4E4E5] border border-[#E4E4E5]">
            {sections.map((sec) => (
              <article key={sec.index} className="bg-white p-8 lg:p-10 space-y-4">
                <span className="text-xs font-semibold tabular-nums text-[#ED1C2E]">
                  {sec.index}.
                </span>
                <h2 className="font-editorial-display text-2xl font-bold text-[#1C1C1C]">
                  {sec.title}
                </h2>
                <p className="text-base leading-[1.85] text-[#5A5D61]">{sec.body}</p>
              </article>
            ))}
          </div>

          <div className="mt-10 border border-[#E4E4E5] bg-white px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs leading-relaxed text-[#5A5D61] max-w-3xl">
              {t(lang, UI_COPY.about.transparencyNote.ar, UI_COPY.about.transparencyNote.fr)}
            </p>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact');
              }}
              className="inline-flex min-h-[44px] items-center gap-2 bg-[#1C1C1C] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#ED1C2E] transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t(lang, UI_COPY.home.ctaButton.ar, UI_COPY.home.ctaButton.fr)}</span>
              <Arrow className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
