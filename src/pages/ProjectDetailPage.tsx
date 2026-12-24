import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import type { Article, Category, Language, Project } from '../types';
import { t, UI_COPY } from '../lib/i18n';
import { formatDate, getVideoEmbedUrl } from '../lib/media';
import { EditorialCover } from '../components/EditorialCover';
import { Lightbox } from '../components/Lightbox';
import { ShareBar } from '../components/ShareBar';

interface ProjectDetailPageProps {
  lang: Language;
  project: Project;
  categories: Category[];
  articles: Article[];
  onNavigate: (path: string) => void;
}

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({
  lang,
  project,
  categories,
  articles,
  onNavigate,
}) => {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const BackArrow = lang === 'ar' ? ArrowRight : ArrowLeft;
  const ForwardArrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  const category = categories.find((c) => c.slug === project.categorySlug && c.type === 'project');
  const categoryName = category ? t(lang, category.name_ar, category.name_fr) : project.categorySlug;

  const relatedArticles = articles.filter((a) => project.relatedArticleIds.includes(a.id));
  const title = t(lang, project.title_ar, project.title_fr);
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div className="bg-white">
      {/* Header Band */}
      <section className="bg-[#1C1C1C] text-white border-b border-white/10">
        <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-6">
          <button
            type="button"
            onClick={() => onNavigate('/realisations')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#96999D] hover:text-white transition-colors cursor-pointer"
          >
            <BackArrow className="h-4 w-4" />
            <span>{t(lang, UI_COPY.labels.backToList.ar, UI_COPY.labels.backToList.fr)}</span>
          </button>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <span className="font-semibold text-[#ED1C2E]">{categoryName}</span>
            {project.isDemo && (
              <>
                <span className="text-[#96999D]" aria-hidden="true">·</span>
                <span className="text-[#96999D]">
                  {t(lang, UI_COPY.labels.demo.ar, UI_COPY.labels.demo.fr)}
                </span>
              </>
            )}
          </div>

          <h1 className="font-editorial-display text-3xl sm:text-5xl font-bold leading-tight text-white text-balance">
            {title}
          </h1>

          <p className="text-base sm:text-lg text-[#C7C9CC] max-w-3xl leading-relaxed">
            {t(lang, project.summary_ar, project.summary_fr)}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <article className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
        {/* Cover */}
        <EditorialCover
          src={project.coverImage}
          alt={title}
          lang={lang}
          variant="dark"
          categoryLabel={categoryName}
          isDemo={project.isDemo}
          aspectClass="aspect-[16/9]"
        />

        {/* Metadata Grid + Description */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <dl className="lg:col-span-4 divide-y divide-[#E4E4E5] border-t border-b border-[#E4E4E5] self-start">
            <div className="py-4">
              <dt className="text-xs font-semibold text-[#96999D] mb-1">
                {t(lang, 'التصنيف', 'Catégorie')}
              </dt>
              <dd className="text-sm font-medium text-[#1C1C1C]">{categoryName}</dd>
            </div>
            {project.eventDate && (
              <div className="py-4">
                <dt className="text-xs font-semibold text-[#96999D] mb-1">
                  {t(lang, 'التاريخ', 'Date de l’événement')}
                </dt>
                <dd className="text-sm font-medium text-[#1C1C1C]">
                  {formatDate(project.eventDate, lang)}
                </dd>
              </div>
            )}
            {t(lang, project.location_ar, project.location_fr) && (
              <div className="py-4">
                <dt className="text-xs font-semibold text-[#96999D] mb-1">
                  {t(lang, 'المكان', 'Lieu')}
                </dt>
                <dd className="text-sm font-medium text-[#1C1C1C]">
                  {t(lang, project.location_ar, project.location_fr)}
                </dd>
              </div>
            )}
            {t(lang, project.partner_ar, project.partner_fr) && (
              <div className="py-4">
                <dt className="text-xs font-semibold text-[#96999D] mb-1">
                  {t(lang, 'المنظمة / الشريك', 'Organisation / Partenaire')}
                </dt>
                <dd className="text-sm font-medium text-[#1C1C1C]">
                  {t(lang, project.partner_ar, project.partner_fr)}
                </dd>
              </div>
            )}
          </dl>

          <div className="lg:col-span-8 space-y-6">
            <div className="text-base sm:text-lg leading-[1.9] text-[#1C1C1C] whitespace-pre-line">
              {t(lang, project.description_ar, project.description_fr)}
            </div>
            <ShareBar title={title} url={shareUrl} lang={lang} />
          </div>
        </div>

        {/* Photo Gallery */}
        {project.gallery.length > 0 && (
          <section className="space-y-6 pt-6 border-t border-[#E4E4E5]">
            <h2 className="font-editorial-display text-2xl font-bold text-[#1C1C1C]">
              {t(lang, 'معرض الصور', 'Galerie photographique')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {project.gallery.map((photo, idx) => (
                <button
                  key={`${photo.url}-${idx}`}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative aspect-[4/3] overflow-hidden bg-[#1C1C1C] text-start cursor-pointer"
                >
                  <img
                    src={photo.url}
                    alt={t(lang, photo.caption_ar, photo.caption_fr) || title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {t(lang, photo.caption_ar, photo.caption_fr) && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                      <p className="text-xs text-white truncate">
                        {t(lang, photo.caption_ar, photo.caption_fr)}
                      </p>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Video Embeds */}
        {project.videos.length > 0 && (
          <section className="space-y-6 pt-6 border-t border-[#E4E4E5]">
            <h2 className="font-editorial-display text-2xl font-bold text-[#1C1C1C]">
              {t(lang, 'التغطيات المرئية', 'Couvertures vidéo')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {project.videos.map((vid, idx) => {
                const parsed = getVideoEmbedUrl(vid.url);
                if (!parsed) return null;
                const vidTitle = t(lang, vid.title_ar, vid.title_fr) || `${title} #${idx + 1}`;
                return (
                  <div key={`${vid.url}-${idx}`} className="border border-[#E4E4E5] bg-[#F7F7F7]">
                    {parsed.type === 'iframe' ? (
                      <div className="aspect-video w-full bg-black">
                        <iframe
                          src={parsed.src}
                          title={vidTitle}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          loading="lazy"
                          className="h-full w-full border-0"
                        />
                      </div>
                    ) : (
                      <div className="p-6">
                        <a
                          href={parsed.src}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-sm font-semibold text-[#ED1C2E] hover:underline"
                        >
                          <span>{vidTitle}</span>
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </div>
                    )}
                    <div className="p-4 text-sm font-medium text-[#1C1C1C]">{vidTitle}</div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Related Publications */}
        {relatedArticles.length > 0 && (
          <section className="space-y-6 pt-6 border-t border-[#E4E4E5]">
            <h2 className="font-editorial-display text-2xl font-bold text-[#1C1C1C]">
              {t(lang, 'مقالات ذات صلة', 'Publications liées')}
            </h2>
            <div className="divide-y divide-[#E4E4E5] border-t border-b border-[#E4E4E5]">
              {relatedArticles.map((art) => (
                <article
                  key={art.id}
                  onClick={() => onNavigate(`/actualites/${art.slug}`)}
                  className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer group"
                >
                  <div className="space-y-1">
                    <p className="text-xs text-[#96999D]">{formatDate(art.publishedAt, lang)}</p>
                    <h3 className="font-editorial-display text-lg font-bold text-[#1C1C1C] group-hover:text-[#ED1C2E] transition-colors">
                      {t(lang, art.title_ar, art.title_fr)}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C1C1C] group-hover:text-[#ED1C2E] whitespace-nowrap">
                    {t(lang, UI_COPY.labels.readArticle.ar, UI_COPY.labels.readArticle.fr)}
                    <ForwardArrow className="h-3.5 w-3.5" />
                  </span>
                </article>
              ))}
            </div>
          </section>
        )}
      </article>

      <Lightbox
        items={project.gallery}
        activeIndex={lightboxIndex}
        lang={lang}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
};
