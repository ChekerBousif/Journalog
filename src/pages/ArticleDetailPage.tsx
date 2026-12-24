import React, { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Article, Category, Language } from '../types';
import { t, UI_COPY } from '../lib/i18n';
import { formatDate, sanitizeHtml } from '../lib/media';
import { EditorialCover } from '../components/EditorialCover';
import { Lightbox } from '../components/Lightbox';
import { ShareBar } from '../components/ShareBar';

interface ArticleDetailPageProps {
  lang: Language;
  article: Article;
  allArticles: Article[];
  categories: Category[];
  onNavigate: (path: string) => void;
}

export const ArticleDetailPage: React.FC<ArticleDetailPageProps> = ({
  lang,
  article,
  allArticles,
  categories,
  onNavigate,
}) => {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const BackArrow = lang === 'ar' ? ArrowRight : ArrowLeft;
  const category = categories.find((c) => c.slug === article.categorySlug && c.type === 'article');
  const categoryName = category ? t(lang, category.name_ar, category.name_fr) : article.categorySlug;

  const title = t(lang, article.title_ar, article.title_fr);
  const safeBody = sanitizeHtml(t(lang, article.content_ar, article.content_fr));
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const related = allArticles.filter((a) => a.id !== article.id).slice(0, 3);

  return (
    <div className="bg-white">
      <article className="mx-auto max-w-[820px] px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
        <button
          type="button"
          onClick={() => onNavigate('/actualites')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#5A5D61] hover:text-[#ED1C2E] transition-colors cursor-pointer"
        >
          <BackArrow className="h-4 w-4" />
          <span>{t(lang, UI_COPY.labels.backToList.ar, UI_COPY.labels.backToList.fr)}</span>
        </button>

        <header className="space-y-5">
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#5A5D61]">
            <span className="font-semibold text-[#ED1C2E]">{categoryName}</span>
            <span aria-hidden="true">·</span>
            <span>{formatDate(article.publishedAt, lang)}</span>
            {article.isDemo && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#96999D]">
                  {t(lang, UI_COPY.labels.demo.ar, UI_COPY.labels.demo.fr)}
                </span>
              </>
            )}
          </div>

          <h1 className="font-editorial-display text-3xl sm:text-5xl font-bold leading-[1.2] text-[#1C1C1C] text-balance">
            {title}
          </h1>

          <p className="text-lg leading-relaxed text-[#5A5D61]">
            {t(lang, article.excerpt_ar, article.excerpt_fr)}
          </p>

          <p className="text-sm font-medium text-[#1C1C1C]">
            {t(lang, 'بقلم:', 'Par :')} {article.author}
          </p>
        </header>

        <EditorialCover
          src={article.coverImage}
          alt={title}
          lang={lang}
          variant="dark"
          categoryLabel={categoryName}
          isDemo={article.isDemo}
          aspectClass="aspect-[16/9]"
        />

        <ShareBar title={title} url={shareUrl} lang={lang} />

        {/* Sanitized Rich-Text Reading Body */}
        <div
          className="editorial-prose max-w-[68ch]"
          dangerouslySetInnerHTML={{ __html: safeBody }}
        />

        {/* Related Photographs */}
        {article.gallery.length > 0 && (
          <section className="space-y-5 pt-8 border-t border-[#E4E4E5]">
            <h2 className="font-editorial-display text-2xl font-bold text-[#1C1C1C]">
              {t(lang, 'صور مرافقة للمقال', 'Photographies associées')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {article.gallery.map((photo, idx) => (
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
                </button>
              ))}
            </div>
          </section>
        )}

        <ShareBar title={title} url={shareUrl} lang={lang} />
      </article>

      {/* Related Articles Band */}
      {related.length > 0 && (
        <section className="bg-[#F7F7F7] border-t border-[#E4E4E5]">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-14">
            <h2 className="font-editorial-display text-2xl font-bold text-[#1C1C1C] mb-8">
              {t(lang, 'مقالات أخرى', 'Articles recommandés')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((item) => (
                <article
                  key={item.id}
                  onClick={() => onNavigate(`/actualites/${item.slug}`)}
                  className="bg-white border border-[#E4E4E5] p-6 space-y-2.5 cursor-pointer hover:border-[#1C1C1C] transition-colors"
                >
                  <p className="text-xs text-[#96999D]">{formatDate(item.publishedAt, lang)}</p>
                  <h3 className="font-editorial-display text-lg font-bold leading-snug text-[#1C1C1C]">
                    {t(lang, item.title_ar, item.title_fr)}
                  </h3>
                  <p className="text-xs text-[#5A5D61] line-clamp-2">
                    {t(lang, item.excerpt_ar, item.excerpt_fr)}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <Lightbox
        items={article.gallery}
        activeIndex={lightboxIndex}
        lang={lang}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
};
