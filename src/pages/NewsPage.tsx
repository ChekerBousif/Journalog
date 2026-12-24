import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import type { Article, Category, Language } from '../types';
import { t, UI_COPY } from '../lib/i18n';
import { formatDate } from '../lib/media';
import { EditorialCover } from '../components/EditorialCover';

interface NewsPageProps {
  lang: Language;
  categories: Category[];
  articles: Article[];
  onNavigate: (path: string) => void;
}

export const NewsPage: React.FC<NewsPageProps> = ({ lang, categories, articles, onNavigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [query, setQuery] = useState('');
  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  const articleCategories = useMemo(
    () => categories.filter((c) => c.type === 'article'),
    [categories]
  );

  const getCategoryName = (slug: string) => {
    const found = articleCategories.find((c) => c.slug === slug);
    return found ? t(lang, found.name_ar, found.name_fr) : slug;
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      if (selectedCategory !== 'all' && a.categorySlug !== selectedCategory) return false;
      if (!q) return true;
      return (
        a.title_ar.toLowerCase().includes(q) ||
        a.title_fr.toLowerCase().includes(q) ||
        a.excerpt_ar.toLowerCase().includes(q) ||
        a.excerpt_fr.toLowerCase().includes(q) ||
        a.author.toLowerCase().includes(q)
      );
    });
  }, [articles, selectedCategory, query]);

  const lead = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div>
      <section className="bg-[#1C1C1C] text-white border-b border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <p className="text-xs font-semibold tracking-wider text-[#ED1C2E] mb-4">
            {t(lang, UI_COPY.home.latestNewsKicker.ar, UI_COPY.home.latestNewsKicker.fr)}
          </p>
          <h1 className="font-editorial-display text-4xl sm:text-5xl font-bold text-white text-balance">
            {t(lang, UI_COPY.nav.news.ar, UI_COPY.nav.news.fr)}
          </h1>
        </div>
      </section>

      <section className="bg-[#F7F7F7] border-b border-[#E4E4E5]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === 'all'}
                onClick={() => setSelectedCategory('all')}
                className={`px-4 py-2 min-h-[40px] text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-[#1C1C1C] text-white border-[#1C1C1C]'
                    : 'bg-white text-[#1C1C1C] border-[#E4E4E5] hover:border-[#1C1C1C]'
                }`}
              >
                {t(lang, UI_COPY.labels.allCategories.ar, UI_COPY.labels.allCategories.fr)}
              </button>
              {articleCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat.slug}
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`px-4 py-2 min-h-[40px] text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                    selectedCategory === cat.slug
                      ? 'bg-[#ED1C2E] text-white border-[#ED1C2E]'
                      : 'bg-white text-[#1C1C1C] border-[#E4E4E5] hover:border-[#1C1C1C]'
                  }`}
                >
                  {t(lang, cat.name_ar, cat.name_fr)}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <Search className="h-4 w-4 text-[#96999D] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t(lang, UI_COPY.labels.search.ar, UI_COPY.labels.search.fr)}
                className="w-full min-h-[42px] bg-white border border-[#E4E4E5] ps-10 pe-3 text-sm text-[#1C1C1C] placeholder:text-[#96999D] focus:outline-none focus:border-[#1C1C1C]"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16 space-y-14">
          {!lead ? (
            <div className="border border-dashed border-[#D0D2D5] bg-[#F7F7F7] p-12 text-center">
              <p className="text-sm text-[#5A5D61]">
                {t(lang, UI_COPY.labels.noResults.ar, UI_COPY.labels.noResults.fr)}
              </p>
            </div>
          ) : (
            <>
              {/* Lead Featured Article */}
              <article
                onClick={() => onNavigate(`/actualites/${lead.slug}`)}
                className="group grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-14 border-b border-[#E4E4E5] cursor-pointer"
              >
                <div className="lg:col-span-7">
                  <EditorialCover
                    src={lead.coverImage}
                    alt={t(lang, lead.title_ar, lead.title_fr)}
                    lang={lang}
                    variant="dark"
                    indexLabel="01"
                    categoryLabel={getCategoryName(lead.categorySlug)}
                    isDemo={lead.isDemo}
                  />
                </div>
                <div className="lg:col-span-5 space-y-4">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#5A5D61]">
                    <span className="font-semibold text-[#ED1C2E]">
                      {getCategoryName(lead.categorySlug)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDate(lead.publishedAt, lang)}</span>
                    {lead.isDemo && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#96999D]">
                          {t(lang, UI_COPY.labels.demo.ar, UI_COPY.labels.demo.fr)}
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="font-editorial-display text-3xl sm:text-4xl font-bold leading-snug text-[#1C1C1C] group-hover:text-[#ED1C2E] transition-colors">
                    {t(lang, lead.title_ar, lead.title_fr)}
                  </h2>
                  <p className="text-base leading-relaxed text-[#5A5D61]">
                    {t(lang, lead.excerpt_ar, lead.excerpt_fr)}
                  </p>
                  <p className="text-xs text-[#96999D]">{lead.author}</p>
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#1C1C1C] border-b-2 border-[#ED1C2E] pb-1 group-hover:text-[#ED1C2E] transition-colors">
                    {t(lang, UI_COPY.labels.readArticle.ar, UI_COPY.labels.readArticle.fr)}
                    <Arrow className="h-4 w-4" />
                  </span>
                </div>
              </article>

              {/* Remaining Articles Grid */}
              {rest.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {rest.map((art, idx) => (
                    <article
                      key={art.id}
                      onClick={() => onNavigate(`/actualites/${art.slug}`)}
                      className="group border border-[#E4E4E5] bg-white flex flex-col cursor-pointer transition-colors hover:border-[#1C1C1C]"
                    >
                      <EditorialCover
                        src={art.coverImage}
                        alt={t(lang, art.title_ar, art.title_fr)}
                        lang={lang}
                        variant={idx % 2 === 0 ? 'light' : 'dark'}
                        indexLabel={String(idx + 2).padStart(2, '0')}
                        categoryLabel={getCategoryName(art.categorySlug)}
                        isDemo={art.isDemo}
                      />
                      <div className="p-6 flex-1 flex flex-col space-y-3">
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#5A5D61]">
                          <span className="font-semibold text-[#ED1C2E]">
                            {getCategoryName(art.categorySlug)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{formatDate(art.publishedAt, lang)}</span>
                        </div>
                        <h3 className="font-editorial-display text-xl font-bold leading-snug text-[#1C1C1C] group-hover:text-[#ED1C2E] transition-colors">
                          {t(lang, art.title_ar, art.title_fr)}
                        </h3>
                        <p className="text-sm leading-relaxed text-[#5A5D61] flex-1">
                          {t(lang, art.excerpt_ar, art.excerpt_fr)}
                        </p>
                        <div className="pt-4 border-t border-[#E4E4E5] flex items-center justify-between text-xs">
                          <span className="text-[#96999D]">{art.author}</span>
                          <span className="font-semibold text-[#1C1C1C] group-hover:text-[#ED1C2E] inline-flex items-center gap-1">
                            {t(lang, UI_COPY.labels.readArticle.ar, UI_COPY.labels.readArticle.fr)}
                            <Arrow className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
};
