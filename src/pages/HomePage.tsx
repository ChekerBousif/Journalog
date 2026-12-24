import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import type {
  Article,
  Category,
  GalleryPhoto,
  Language,
  MediaItem,
  Partner,
  Project,
  ServiceItem,
  SiteSettings,
} from '../types';
import { BRAND_DESCRIPTION_AR, BRAND_DESCRIPTION_FR, t, UI_COPY } from '../lib/i18n';
import { formatDate, isValidDisplayUrl } from '../lib/media';
import { EditorialCover } from '../components/EditorialCover';
import { Lightbox } from '../components/Lightbox';

interface HomePageProps {
  lang: Language;
  settings: SiteSettings;
  categories: Category[];
  projects: Project[];
  articles: Article[];
  services: ServiceItem[];
  gallery: GalleryPhoto[];
  partners: Partner[];
  onNavigate: (path: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  lang,
  settings,
  categories,
  projects,
  articles,
  services,
  gallery,
  partners,
  onNavigate,
}) => {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  const getCategoryName = (slug: string, type: 'project' | 'article') => {
    const found = categories.find((c) => c.slug === slug && c.type === type);
    return found ? t(lang, found.name_ar, found.name_fr) : slug;
  };

  // Pick featured projects respecting admin order/selection
  const featuredProjects = (() => {
    const preferred = settings.featuredProjectIds
      .map((id) => projects.find((p) => p.id === id))
      .filter((p): p is Project => Boolean(p));
    if (preferred.length > 0) return preferred.slice(0, 3);
    const flagged = projects.filter((p) => p.featured);
    return (flagged.length > 0 ? flagged : projects).slice(0, 3);
  })();

  const latestArticles = articles.slice(0, 4);
  const leadArticle = latestArticles[0];
  const secondaryArticles = latestArticles.slice(1, 4);

  const galleryItems: MediaItem[] = gallery.map((g) => ({
    url: g.url,
    caption_ar: g.caption_ar || g.title_ar,
    caption_fr: g.caption_fr || g.title_fr,
  }));

  const hasHeroPhoto = Boolean(settings.heroImage && isValidDisplayUrl(settings.heroImage) && !heroImgFailed);
  const logoSrc = settings.logoUrl || '/assets/aistudio/f1_a048c3f2.jpg';

  return (
    <div>
      {/* 1. HERO SECTION — Editorial Black Canvas */}
      <section className="relative bg-[#1C1C1C] text-white overflow-hidden">
        {hasHeroPhoto && (
          <>
            <img
              src={settings.heroImage}
              alt="جورنالوڨ | JOURNALOG"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="absolute inset-0 h-full w-full object-cover opacity-35"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#1C1C1C] via-[#1C1C1C]/75 to-[#1C1C1C]/60"
            />
          </>
        )}

        <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 animate-editorial-enter">
              <div className="flex items-center gap-3 text-xs font-medium tracking-wider text-[#96999D]">
                <span className="h-[2px] w-8 bg-[#ED1C2E]" aria-hidden="true" />
                <span>جورنالوڨ | JOURNALOG</span>
              </div>

              <h1 className="font-editorial-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.18] text-balance text-white">
                {t(lang, settings.heroHeadline_ar, settings.heroHeadline_fr)}
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-[#C7C9CC] max-w-2xl">
                {t(lang, settings.heroSubtitle_ar, settings.heroSubtitle_fr)}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <a
                  href="/realisations"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/realisations');
                  }}
                  className="inline-flex min-h-[48px] items-center gap-2.5 bg-[#ED1C2E] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C91424] whitespace-nowrap"
                >
                  <span>{t(lang, UI_COPY.home.discoverWork.ar, UI_COPY.home.discoverWork.fr)}</span>
                  <Arrow className="h-4 w-4" />
                </a>
                <a
                  href="/services"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/services');
                  }}
                  className="inline-flex min-h-[48px] items-center gap-2.5 border border-white/30 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#1C1C1C] whitespace-nowrap"
                >
                  <span>{t(lang, UI_COPY.home.discoverServices.ar, UI_COPY.home.discoverServices.fr)}</span>
                </a>
              </div>
            </div>

            {/* Official Logo Editorial Showcase Panel */}
            <div className="lg:col-span-5">
              <div className="border border-white/15 bg-[#1C1C1C] p-6 sm:p-10">
                <img
                  src={logoSrc}
                  alt="جورنالوڨ | JOURNALOG"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-contain block max-h-[280px] mx-auto"
                />
                <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between text-xs text-[#96999D]">
                  <span>{t(lang, 'جريدة إلكترونية · تونس', 'Journal électronique · Tunisie')}</span>
                  <span>{t(lang, 'ثقافة · مجتمع · جمعيات', 'Culture · Associatif')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT INTRODUCTION — Crisp White Canvas */}
      <section className="bg-white border-b border-[#E4E4E5]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 space-y-3">
              <p className="text-xs font-semibold tracking-wider text-[#ED1C2E]">
                {t(lang, UI_COPY.home.aboutKicker.ar, UI_COPY.home.aboutKicker.fr)}
              </p>
              <h2 className="font-editorial-display text-3xl font-bold leading-snug text-[#1C1C1C] text-balance">
                {t(lang, UI_COPY.home.aboutTitle.ar, UI_COPY.home.aboutTitle.fr)}
              </h2>
            </div>
            <div className="lg:col-span-8 space-y-6">
              <p className="text-lg leading-[1.85] text-[#1C1C1C] max-w-3xl">
                {t(lang, BRAND_DESCRIPTION_AR, BRAND_DESCRIPTION_FR)}
              </p>
              <a
                href="/a-propos"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/a-propos');
                }}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#1C1C1C] border-b-2 border-[#ED1C2E] pb-1 hover:text-[#ED1C2E] transition-colors"
              >
                <span>{t(lang, UI_COPY.home.aboutReadMore.ar, UI_COPY.home.aboutReadMore.fr)}</span>
                <Arrow className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED COVERAGE / PORTFOLIO — Asymmetric Editorial Grid */}
      <section className="bg-[#F7F7F7] border-b border-[#E4E4E5]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-6 border-b border-[#E4E4E5]">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wider text-[#ED1C2E]">
                {t(lang, UI_COPY.home.featuredKicker.ar, UI_COPY.home.featuredKicker.fr)}
              </p>
              <h2 className="font-editorial-display text-3xl sm:text-4xl font-bold text-[#1C1C1C]">
                {t(lang, UI_COPY.home.featuredTitle.ar, UI_COPY.home.featuredTitle.fr)}
              </h2>
            </div>
            <a
              href="/realisations"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/realisations');
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#1C1C1C] hover:text-[#ED1C2E] transition-colors whitespace-nowrap"
            >
              <span>{t(lang, UI_COPY.home.allWork.ar, UI_COPY.home.allWork.fr)}</span>
              <Arrow className="h-4 w-4" />
            </a>
          </div>

          {featuredProjects.length === 0 ? (
            <p className="text-sm text-[#5A5D61] py-8">
              {t(lang, UI_COPY.labels.noResults.ar, UI_COPY.labels.noResults.fr)}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProjects.map((project, idx) => (
                <article
                  key={project.id}
                  onClick={() => onNavigate(`/realisations/${project.slug}`)}
                  className="group bg-white border border-[#E4E4E5] flex flex-col cursor-pointer transition-colors hover:border-[#1C1C1C]"
                >
                  <EditorialCover
                    src={project.coverImage}
                    alt={t(lang, project.title_ar, project.title_fr)}
                    lang={lang}
                    variant={idx === 1 ? 'light' : 'dark'}
                    indexLabel={`0${idx + 1}`}
                    categoryLabel={getCategoryName(project.categorySlug, 'project')}
                    isDemo={project.isDemo}
                  />
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5A5D61] mb-3">
                      <span className="font-semibold text-[#ED1C2E]">
                        {getCategoryName(project.categorySlug, 'project')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDate(project.eventDate, lang)}</span>
                      {t(lang, project.location_ar, project.location_fr) && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{t(lang, project.location_ar, project.location_fr)}</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-editorial-display text-xl font-bold leading-snug text-[#1C1C1C] group-hover:text-[#ED1C2E] transition-colors mb-3">
                      {t(lang, project.title_ar, project.title_fr)}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#5A5D61] flex-1 mb-5">
                      {t(lang, project.summary_ar, project.summary_fr)}
                    </p>
                    <div className="pt-4 border-t border-[#E4E4E5] flex items-center justify-between text-xs font-semibold text-[#1C1C1C]">
                      <span className="inline-flex items-center gap-1.5 group-hover:text-[#ED1C2E] transition-colors">
                        {t(lang, UI_COPY.labels.viewDetails.ar, UI_COPY.labels.viewDetails.fr)}
                        <Arrow className="h-3.5 w-3.5" />
                      </span>
                      {project.isDemo && (
                        <span className="text-[#96999D] font-normal">
                          {t(lang, UI_COPY.labels.demo.ar, UI_COPY.labels.demo.fr)}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. SERVICES OVERVIEW — Structured Numbered Index */}
      <section className="bg-white border-b border-[#E4E4E5]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-6 border-b border-[#E4E4E5]">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#ED1C2E]">
                {t(lang, UI_COPY.home.servicesKicker.ar, UI_COPY.home.servicesKicker.fr)}
              </p>
              <h2 className="font-editorial-display text-3xl sm:text-4xl font-bold text-[#1C1C1C]">
                {t(lang, UI_COPY.home.servicesTitle.ar, UI_COPY.home.servicesTitle.fr)}
              </h2>
              <p className="text-sm text-[#5A5D61]">
                {t(lang, UI_COPY.home.servicesNote.ar, UI_COPY.home.servicesNote.fr)}
              </p>
            </div>
            <a
              href="/services"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/services');
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#1C1C1C] hover:text-[#ED1C2E] transition-colors whitespace-nowrap"
            >
              <span>{t(lang, UI_COPY.home.allServices.ar, UI_COPY.home.allServices.fr)}</span>
              <Arrow className="h-4 w-4" />
            </a>
          </div>

          <div className="divide-y divide-[#E4E4E5]">
            {services.slice(0, 4).map((srv, idx) => (
              <div
                key={srv.id}
                onClick={() => onNavigate('/services')}
                className="group grid grid-cols-1 md:grid-cols-12 gap-4 py-6 items-baseline cursor-pointer transition-colors hover:bg-[#F7F7F7] px-2 -mx-2"
              >
                <span className="md:col-span-1 text-sm font-semibold tabular-nums text-[#ED1C2E]">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <h3 className="md:col-span-4 text-lg font-bold text-[#1C1C1C] group-hover:text-[#ED1C2E] transition-colors">
                  {t(lang, srv.title_ar, srv.title_fr)}
                </h3>
                <p className="md:col-span-5 text-sm leading-relaxed text-[#5A5D61]">
                  {t(lang, srv.summary_ar, srv.summary_fr)}
                </p>
                <div className="md:col-span-2 md:text-end text-xs text-[#96999D]">
                  {srv.confirmed
                    ? t(lang, UI_COPY.labels.confirmedService.ar, UI_COPY.labels.confirmedService.fr)
                    : t(lang, UI_COPY.labels.pendingConfirmation.ar, UI_COPY.labels.pendingConfirmation.fr)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. LATEST PUBLICATIONS — 3-Tier Editorial Broadsheet */}
      <section className="bg-white border-b border-[#E4E4E5]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-6 border-b border-[#E4E4E5]">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wider text-[#ED1C2E]">
                {t(lang, UI_COPY.home.latestNewsKicker.ar, UI_COPY.home.latestNewsKicker.fr)}
              </p>
              <h2 className="font-editorial-display text-3xl sm:text-4xl font-bold text-[#1C1C1C]">
                {t(lang, UI_COPY.home.latestNewsTitle.ar, UI_COPY.home.latestNewsTitle.fr)}
              </h2>
            </div>
            <a
              href="/actualites"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/actualites');
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#1C1C1C] hover:text-[#ED1C2E] transition-colors whitespace-nowrap"
            >
              <span>{t(lang, UI_COPY.home.allNews.ar, UI_COPY.home.allNews.fr)}</span>
              <Arrow className="h-4 w-4" />
            </a>
          </div>

          {leadArticle && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              {/* Lead story */}
              <article
                onClick={() => onNavigate(`/actualites/${leadArticle.slug}`)}
                className="lg:col-span-7 group cursor-pointer flex flex-col"
              >
                <EditorialCover
                  src={leadArticle.coverImage}
                  alt={t(lang, leadArticle.title_ar, leadArticle.title_fr)}
                  lang={lang}
                  variant="dark"
                  indexLabel="01"
                  categoryLabel={getCategoryName(leadArticle.categorySlug, 'article')}
                  isDemo={leadArticle.isDemo}
                />
                <div className="pt-5 space-y-3">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#5A5D61]">
                    <span className="font-semibold text-[#ED1C2E]">
                      {getCategoryName(leadArticle.categorySlug, 'article')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDate(leadArticle.publishedAt, lang)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{leadArticle.author}</span>
                  </div>
                  <h3 className="font-editorial-display text-2xl sm:text-3xl font-bold leading-snug text-[#1C1C1C] group-hover:text-[#ED1C2E] transition-colors">
                    {t(lang, leadArticle.title_ar, leadArticle.title_fr)}
                  </h3>
                  <p className="text-base leading-relaxed text-[#5A5D61] max-w-2xl">
                    {t(lang, leadArticle.excerpt_ar, leadArticle.excerpt_fr)}
                  </p>
                </div>
              </article>

              {/* Secondary stories list */}
              <div className="lg:col-span-5 divide-y divide-[#E4E4E5] border-t lg:border-t-0 lg:border-s border-[#E4E4E5] lg:ps-8 flex flex-col justify-between">
                {secondaryArticles.map((art) => (
                  <article
                    key={art.id}
                    onClick={() => onNavigate(`/actualites/${art.slug}`)}
                    className="py-6 first:pt-6 lg:first:pt-0 group cursor-pointer space-y-2"
                  >
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#5A5D61]">
                      <span className="font-semibold text-[#ED1C2E]">
                        {getCategoryName(art.categorySlug, 'article')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDate(art.publishedAt, lang)}</span>
                    </div>
                    <h3 className="font-editorial-display text-xl font-bold leading-snug text-[#1C1C1C] group-hover:text-[#ED1C2E] transition-colors">
                      {t(lang, art.title_ar, art.title_fr)}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#5A5D61]">
                      {t(lang, art.excerpt_ar, art.excerpt_fr)}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 6. FEATURED PHOTO GALLERY */}
      <section className="bg-[#1C1C1C] text-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="space-y-2 mb-10 pb-6 border-b border-white/15">
            <p className="text-xs font-semibold tracking-wider text-[#ED1C2E]">
              {t(lang, UI_COPY.home.galleryKicker.ar, UI_COPY.home.galleryKicker.fr)}
            </p>
            <h2 className="font-editorial-display text-3xl sm:text-4xl font-bold text-white">
              {t(lang, UI_COPY.home.galleryTitle.ar, UI_COPY.home.galleryTitle.fr)}
            </h2>
          </div>

          {galleryItems.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[0, 1, 2].map((idx) => (
                <EditorialCover
                  key={idx}
                  alt={t(lang, UI_COPY.home.galleryEmpty.ar, UI_COPY.home.galleryEmpty.fr)}
                  lang={lang}
                  variant="dark"
                  indexLabel={`0${idx + 1}`}
                  categoryLabel={t(lang, 'معرض الصور', 'GALERIE')}
                  aspectClass="aspect-[4/3]"
                  className="border border-white/15"
                />
              ))}
              <p className="md:col-span-3 text-sm text-[#96999D] pt-2">
                {t(lang, UI_COPY.home.galleryEmpty.ar, UI_COPY.home.galleryEmpty.fr)}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {galleryItems.slice(0, 6).map((item, idx) => (
                <button
                  key={`${item.url}-${idx}`}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative aspect-[4/3] overflow-hidden bg-black text-start cursor-pointer"
                >
                  <img
                    src={item.url}
                    alt={t(lang, item.caption_ar, item.caption_fr) || 'Journalog gallery'}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {t(lang, item.caption_ar, item.caption_fr) && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4">
                      <p className="text-xs text-white truncate">
                        {t(lang, item.caption_ar, item.caption_fr)}
                      </p>
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. PARTNERS & COLLABORATIONS — Verified Admin Entries Only */}
      <section className="bg-white border-b border-[#E4E4E5]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="space-y-2 mb-8">
            <p className="text-xs font-semibold tracking-wider text-[#ED1C2E]">
              {t(lang, UI_COPY.home.partnersKicker.ar, UI_COPY.home.partnersKicker.fr)}
            </p>
            <h2 className="font-editorial-display text-2xl sm:text-3xl font-bold text-[#1C1C1C]">
              {t(lang, UI_COPY.home.partnersTitle.ar, UI_COPY.home.partnersTitle.fr)}
            </h2>
          </div>

          {partners.length === 0 ? (
            <div className="border border-dashed border-[#D0D2D5] bg-[#F7F7F7] px-6 py-10 text-center">
              <p className="text-sm text-[#5A5D61] max-w-xl mx-auto">
                {t(lang, UI_COPY.home.partnersEmpty.ar, UI_COPY.home.partnersEmpty.fr)}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {partners.map((partner) => (
                <a
                  key={partner.id}
                  href={partner.websiteUrl || '#'}
                  target={partner.websiteUrl ? '_blank' : undefined}
                  rel={partner.websiteUrl ? 'noopener noreferrer' : undefined}
                  onClick={(e) => {
                    if (!partner.websiteUrl) e.preventDefault();
                  }}
                  className="border border-[#E4E4E5] bg-white p-6 flex flex-col items-center justify-center gap-3 text-center transition-colors hover:border-[#1C1C1C]"
                >
                  {partner.logoUrl && isValidDisplayUrl(partner.logoUrl) ? (
                    <img
                      src={partner.logoUrl}
                      alt={partner.name}
                      referrerPolicy="no-referrer"
                      className="h-14 w-auto object-contain"
                    />
                  ) : (
                    <span className="text-base font-bold text-[#1C1C1C]">{partner.name}</span>
                  )}
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#5A5D61]">
                    <span>{partner.name}</span>
                    {partner.websiteUrl && <ExternalLink className="h-3 w-3" />}
                  </span>
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 8. FINAL CONTACT CTA */}
      <section className="bg-[#1C1C1C] text-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#ED1C2E]">
                {t(lang, UI_COPY.home.ctaKicker.ar, UI_COPY.home.ctaKicker.fr)}
              </p>
              <h2 className="font-editorial-display text-3xl sm:text-4xl font-bold text-white text-balance">
                {t(lang, UI_COPY.home.ctaTitle.ar, UI_COPY.home.ctaTitle.fr)}
              </h2>
              <p className="text-base text-[#C7C9CC] leading-relaxed">
                {t(lang, UI_COPY.home.ctaBody.ar, UI_COPY.home.ctaBody.fr)}
              </p>
            </div>
            <div className="shrink-0">
              <a
                href="/contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/contact');
                }}
                className="inline-flex min-h-[50px] items-center gap-2.5 bg-[#ED1C2E] px-8 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#C91424] whitespace-nowrap"
              >
                <span>{t(lang, UI_COPY.home.ctaButton.ar, UI_COPY.home.ctaButton.fr)}</span>
                <Arrow className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <Lightbox
        items={galleryItems}
        activeIndex={lightboxIndex}
        lang={lang}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
};
