import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import type { Category, Language, Project } from '../types';
import { t, UI_COPY } from '../lib/i18n';
import { formatDate } from '../lib/media';
import { EditorialCover } from '../components/EditorialCover';

interface PortfolioPageProps {
  lang: Language;
  categories: Category[];
  projects: Project[];
  onNavigate: (path: string) => void;
}

export const PortfolioPage: React.FC<PortfolioPageProps> = ({
  lang,
  categories,
  projects,
  onNavigate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [query, setQuery] = useState('');
  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  const projectCategories = useMemo(
    () => categories.filter((c) => c.type === 'project'),
    [categories]
  );

  const getCategoryName = (slug: string) => {
    const found = projectCategories.find((c) => c.slug === slug);
    return found ? t(lang, found.name_ar, found.name_fr) : slug;
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (selectedCategory !== 'all' && p.categorySlug !== selectedCategory) return false;
      if (!q) return true;
      return (
        p.title_ar.toLowerCase().includes(q) ||
        p.title_fr.toLowerCase().includes(q) ||
        p.summary_ar.toLowerCase().includes(q) ||
        p.summary_fr.toLowerCase().includes(q) ||
        p.location_ar.toLowerCase().includes(q) ||
        p.location_fr.toLowerCase().includes(q)
      );
    });
  }, [projects, selectedCategory, query]);

  return (
    <div>
      <section className="bg-[#1C1C1C] text-white border-b border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <p className="text-xs font-semibold tracking-wider text-[#ED1C2E] mb-4">
            {t(lang, UI_COPY.home.featuredKicker.ar, UI_COPY.home.featuredKicker.fr)}
          </p>
          <h1 className="font-editorial-display text-4xl sm:text-5xl font-bold text-white text-balance">
            {t(lang, UI_COPY.nav.portfolio.ar, UI_COPY.nav.portfolio.fr)}
          </h1>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="bg-[#F7F7F7] border-b border-[#E4E4E5]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-6 space-y-5">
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
              {projectCategories.map((cat) => (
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

      {/* Dynamic Portfolio Grid */}
      <section className="bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16">
          {filtered.length === 0 ? (
            <div className="border border-dashed border-[#D0D2D5] bg-[#F7F7F7] p-12 text-center">
              <p className="text-sm text-[#5A5D61]">
                {t(lang, UI_COPY.labels.noResults.ar, UI_COPY.labels.noResults.fr)}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((project, idx) => (
                <article
                  key={project.id}
                  onClick={() => onNavigate(`/realisations/${project.slug}`)}
                  className="group border border-[#E4E4E5] bg-white flex flex-col cursor-pointer transition-colors hover:border-[#1C1C1C]"
                >
                  <EditorialCover
                    src={project.coverImage}
                    alt={t(lang, project.title_ar, project.title_fr)}
                    lang={lang}
                    variant={idx % 2 === 0 ? 'dark' : 'light'}
                    indexLabel={String(idx + 1).padStart(2, '0')}
                    categoryLabel={getCategoryName(project.categorySlug)}
                    isDemo={project.isDemo}
                  />
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5A5D61] mb-3">
                      <span className="font-semibold text-[#ED1C2E]">
                        {getCategoryName(project.categorySlug)}
                      </span>
                      {project.eventDate && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{formatDate(project.eventDate, lang)}</span>
                        </>
                      )}
                      {t(lang, project.location_ar, project.location_fr) && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{t(lang, project.location_ar, project.location_fr)}</span>
                        </>
                      )}
                    </div>
                    <h2 className="font-editorial-display text-xl font-bold leading-snug text-[#1C1C1C] group-hover:text-[#ED1C2E] transition-colors mb-3">
                      {t(lang, project.title_ar, project.title_fr)}
                    </h2>
                    <p className="text-sm leading-relaxed text-[#5A5D61] flex-1 mb-5">
                      {t(lang, project.summary_ar, project.summary_fr)}
                    </p>
                    <div className="pt-4 border-t border-[#E4E4E5] flex items-center justify-between text-xs font-semibold">
                      <span className="inline-flex items-center gap-1.5 text-[#1C1C1C] group-hover:text-[#ED1C2E] transition-colors">
                        {t(lang, UI_COPY.labels.viewDetails.ar, UI_COPY.labels.viewDetails.fr)}
                        <Arrow className="h-3.5 w-3.5" />
                      </span>
                      {project.isDemo && (
                        <span className="font-normal text-[#96999D]">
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
    </div>
  );
};
