import React, { useCallback, useEffect, useState } from 'react';
import type { Language, PublicSitePayload } from './types';
import { api } from './lib/api';
import { t, UI_COPY } from './lib/i18n';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { NewsPage } from './pages/NewsPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

function setMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function App() {
  const [site, setSite] = useState<PublicSitePayload | null>(null);
  const [error, setError] = useState('');
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem('journalog_lang');
      return saved === 'fr' ? 'fr' : 'ar';
    } catch {
      return 'ar';
    }
  });
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  const fetchSite = useCallback(async () => {
    try {
      const data = await api.getSite();
      setSite(data);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load content');
    }
  }, []);

  useEffect(() => {
    void fetchSite();
  }, [fetchSite]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Update HTML lang, dir, and persistence
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem('journalog_lang', lang);
    } catch {
      // ignore storage restrictions
    }
  }, [lang]);

  // Dynamic SEO & OpenGraph metadata per route & language
  useEffect(() => {
    if (!site) return;
    const baseTitle = t(lang, site.settings.seoTitle_ar, site.settings.seoTitle_fr);
    const baseDesc = t(lang, site.settings.seoDescription_ar, site.settings.seoDescription_fr);

    let title = baseTitle;
    let desc = baseDesc;
    let ogImage = site.settings.logoUrl || '/assets/aistudio/f1_a048c3f2.jpg';

    const projMatch = /^\/realisations\/([^/]+)$/.exec(currentPath);
    const artMatch = /^\/actualites\/([^/]+)$/.exec(currentPath);

    if (projMatch) {
      const p = site.projects.find((item) => item.slug === decodeURIComponent(projMatch[1]));
      if (p) {
        title = `${t(lang, p.title_ar, p.title_fr)} — JOURNALOG`;
        desc = t(lang, p.summary_ar, p.summary_fr) || baseDesc;
        if (p.coverImage) ogImage = p.coverImage;
      }
    } else if (artMatch) {
      const a = site.articles.find((item) => item.slug === decodeURIComponent(artMatch[1]));
      if (a) {
        title = `${t(lang, a.title_ar, a.title_fr)} — JOURNALOG`;
        desc = t(lang, a.excerpt_ar, a.excerpt_fr) || baseDesc;
        if (a.coverImage) ogImage = a.coverImage;
      }
    } else if (currentPath === '/a-propos') {
      title = `${t(lang, UI_COPY.nav.about.ar, UI_COPY.nav.about.fr)} — ${t(lang, 'جورنالوڨ', 'JOURNALOG')}`;
    } else if (currentPath === '/services') {
      title = `${t(lang, UI_COPY.nav.services.ar, UI_COPY.nav.services.fr)} — ${t(lang, 'جورنالوڨ', 'JOURNALOG')}`;
    } else if (currentPath === '/realisations') {
      title = `${t(lang, UI_COPY.nav.portfolio.ar, UI_COPY.nav.portfolio.fr)} — ${t(lang, 'جورنالوڨ', 'JOURNALOG')}`;
    } else if (currentPath === '/actualites') {
      title = `${t(lang, UI_COPY.nav.news.ar, UI_COPY.nav.news.fr)} — ${t(lang, 'جورنالوڨ', 'JOURNALOG')}`;
    } else if (currentPath === '/contact') {
      title = `${t(lang, UI_COPY.nav.contact.ar, UI_COPY.nav.contact.fr)} — ${t(lang, 'جورنالوڨ', 'JOURNALOG')}`;
    }

    document.title = title;
    setMetaTag('name', 'description', desc);
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', desc);
    setMetaTag('property', 'og:image', ogImage);
    setMetaTag('property', 'og:url', window.location.origin + currentPath);
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', desc);
  }, [site, currentPath, lang]);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (!site) {
    return (
      <div className="min-h-screen bg-[#1C1C1C] text-white flex flex-col items-center justify-center p-6 gap-5">
        <img
          src="/assets/aistudio/f1_a048c3f2.jpg"
          alt="جورنالوڨ | JOURNALOG"
          className="h-20 w-auto object-contain"
        />
        {error ? (
          <div className="text-center space-y-3">
            <p className="text-sm text-[#ED1C2E]">{error}</p>
            <button
              type="button"
              onClick={() => void fetchSite()}
              className="px-5 py-2.5 bg-[#ED1C2E] text-white text-xs font-semibold cursor-pointer"
            >
              {t(lang, 'إعادة المحاولة', 'Réessayer')}
            </button>
          </div>
        ) : (
          <p className="text-xs text-[#96999D]">
            {t(lang, UI_COPY.labels.loading.ar, UI_COPY.labels.loading.fr)}
          </p>
        )}
      </div>
    );
  }

  const renderRoute = () => {
    if (currentPath === '/' || currentPath === '') {
      return (
        <HomePage
          lang={lang}
          settings={site.settings}
          categories={site.categories}
          projects={site.projects}
          articles={site.articles}
          services={site.services}
          gallery={site.gallery}
          partners={site.partners}
          onNavigate={navigate}
        />
      );
    }
    if (currentPath === '/a-propos') {
      return <AboutPage lang={lang} settings={site.settings} onNavigate={navigate} />;
    }
    if (currentPath === '/services') {
      return <ServicesPage lang={lang} services={site.services} onNavigate={navigate} />;
    }
    if (currentPath === '/realisations') {
      return (
        <PortfolioPage
          lang={lang}
          categories={site.categories}
          projects={site.projects}
          onNavigate={navigate}
        />
      );
    }
    const projMatch = /^\/realisations\/([^/]+)$/.exec(currentPath);
    if (projMatch) {
      const slug = decodeURIComponent(projMatch[1]);
      const project = site.projects.find((p) => p.slug === slug);
      if (project) {
        return (
          <ProjectDetailPage
            lang={lang}
            project={project}
            categories={site.categories}
            articles={site.articles}
            onNavigate={navigate}
          />
        );
      }
      return (
        <PortfolioPage
          lang={lang}
          categories={site.categories}
          projects={site.projects}
          onNavigate={navigate}
        />
      );
    }
    if (currentPath === '/actualites') {
      return (
        <NewsPage
          lang={lang}
          categories={site.categories}
          articles={site.articles}
          onNavigate={navigate}
        />
      );
    }
    const artMatch = /^\/actualites\/([^/]+)$/.exec(currentPath);
    if (artMatch) {
      const slug = decodeURIComponent(artMatch[1]);
      const article = site.articles.find((a) => a.slug === slug);
      if (article) {
        return (
          <ArticleDetailPage
            lang={lang}
            article={article}
            allArticles={site.articles}
            categories={site.categories}
            onNavigate={navigate}
          />
        );
      }
      return (
        <NewsPage
          lang={lang}
          categories={site.categories}
          articles={site.articles}
          onNavigate={navigate}
        />
      );
    }
    if (currentPath === '/contact') {
      return <ContactPage lang={lang} settings={site.settings} />;
    }
    if (currentPath === '/admin') {
      return (
        <AdminPage
          lang={lang}
          onSiteDataUpdated={fetchSite}
          onNavigate={navigate}
        />
      );
    }
    // Fallback to Homepage for unmatched paths
    return (
      <HomePage
        lang={lang}
        settings={site.settings}
        categories={site.categories}
        projects={site.projects}
        articles={site.articles}
        services={site.services}
        gallery={site.gallery}
        partners={site.partners}
        onNavigate={navigate}
      />
    );
  };

  return (
    <Layout
      lang={lang}
      currentPath={currentPath}
      settings={site.settings}
      onNavigate={navigate}
      onChangeLang={setLang}
    >
      {renderRoute()}
    </Layout>
  );
}

export default App;
