import React, { useState } from 'react';
import { ExternalLink, Menu, X } from 'lucide-react';
import type { Language, SiteSettings } from '../types';
import { OFFICIAL_FACEBOOK_URL, t, UI_COPY } from '../lib/i18n';

interface LayoutProps {
  children: React.ReactNode;
  lang: Language;
  currentPath: string;
  settings: SiteSettings;
  onNavigate: (path: string) => void;
  onChangeLang: (lang: Language) => void;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  lang,
  currentPath,
  settings,
  onNavigate,
  onChangeLang,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { path: '/', label: t(lang, UI_COPY.nav.home.ar, UI_COPY.nav.home.fr) },
    { path: '/a-propos', label: t(lang, UI_COPY.nav.about.ar, UI_COPY.nav.about.fr) },
    { path: '/services', label: t(lang, UI_COPY.nav.services.ar, UI_COPY.nav.services.fr) },
    { path: '/realisations', label: t(lang, UI_COPY.nav.portfolio.ar, UI_COPY.nav.portfolio.fr) },
    { path: '/actualites', label: t(lang, UI_COPY.nav.news.ar, UI_COPY.nav.news.fr) },
    { path: '/contact', label: t(lang, UI_COPY.nav.contact.ar, UI_COPY.nav.contact.fr) },
  ];

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    return currentPath === path || currentPath.startsWith(`${path}/`);
  };

  const handleLinkClick = (path: string, e: React.MouseEvent) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(path);
  };

  const fbUrl = settings.facebookUrl || OFFICIAL_FACEBOOK_URL;
  const logoSrc = settings.logoUrl || '/assets/aistudio/f1_a048c3f2.jpg';

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1C1C1C]">
      {/* Sticky Single-Row Editorial Masthead */}
      <header className="sticky top-0 z-40 h-16 bg-[#1C1C1C] border-b border-white/10 text-white">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Official Journalog Logo */}
          <a
            href="/"
            onClick={(e) => handleLinkClick('/', e)}
            className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#ED1C2E]"
            aria-label="جورنالوڨ | JOURNALOG"
          >
            <img
              src={logoSrc}
              alt="جورنالوڨ | JOURNALOG"
              className="h-11 w-auto object-contain block"
              referrerPolicy="no-referrer"
            />
          </a>

          {/* Zone 2: Clean Typography Navigation Links */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = isActive(item.path);
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLinkClick(item.path, e)}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'text-white' : 'text-[#96999D] hover:text-white'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#ED1C2E]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Language Toggle + Mobile Menu Button */}
          <div className="flex items-center gap-3 shrink-0">
            <div
              className="flex items-center border border-white/20 text-xs font-semibold"
              role="group"
              aria-label="Language selector"
            >
              <button
                type="button"
                onClick={() => onChangeLang('ar')}
                className={`px-3 py-1.5 min-h-[36px] whitespace-nowrap transition-colors cursor-pointer ${
                  lang === 'ar' ? 'bg-[#ED1C2E] text-white' : 'text-[#96999D] hover:text-white'
                }`}
              >
                العربية
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('fr')}
                className={`px-3 py-1.5 min-h-[36px] whitespace-nowrap transition-colors cursor-pointer ${
                  lang === 'fr' ? 'bg-[#ED1C2E] text-white' : 'text-[#96999D] hover:text-white'
                }`}
              >
                FR
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex lg:hidden min-h-[44px] min-w-[44px] items-center justify-center border border-white/20 text-white hover:border-[#ED1C2E] hover:text-[#ED1C2E] transition-colors cursor-pointer"
              aria-label={mobileOpen ? t(lang, UI_COPY.nav.close.ar, UI_COPY.nav.close.fr) : t(lang, UI_COPY.nav.menu.ar, UI_COPY.nav.menu.fr)}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#1C1C1C] border-b border-white/15 px-4 pb-6 pt-3">
            <nav className="flex flex-col divide-y divide-white/10">
              {navItems.map((item) => {
                const active = isActive(item.path);
                return (
                  <a
                    key={item.path}
                    href={item.path}
                    onClick={(e) => handleLinkClick(item.path, e)}
                    className={`py-3.5 text-base font-medium flex items-center justify-between ${
                      active ? 'text-[#ED1C2E]' : 'text-white hover:text-[#ED1C2E]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && <span className="h-[2px] w-5 bg-[#ED1C2E]" aria-hidden="true" />}
                  </a>
                );
              })}
              <a
                href="/admin"
                onClick={(e) => handleLinkClick('/admin', e)}
                className="py-3.5 text-sm text-[#96999D] hover:text-white"
              >
                {t(lang, UI_COPY.nav.admin.ar, UI_COPY.nav.admin.fr)}
              </a>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Editorial Black Footer */}
      <footer className="bg-[#1C1C1C] text-white border-t border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            <div className="md:col-span-5 space-y-5">
              <img
                src={logoSrc}
                alt="جورنالوڨ | JOURNALOG"
                className="h-14 w-auto object-contain block"
                referrerPolicy="no-referrer"
              />
              <p className="text-sm leading-relaxed text-[#96999D] max-w-md">
                {t(
                  lang,
                  'جورنالوڨ هو جريدة إلكترونية تسعى لتغطية التظاهرات والندوات الصحفية المتعلقة بالأنشطة الثقافية والجمعياتية في مختلف أنحاء تونس.',
                  'Journalog est un journal électronique dédié à la couverture des manifestations et conférences de presse culturelles et associatives en Tunisie.'
                )}
              </p>
            </div>

            <div className="md:col-span-4 space-y-4">
              <h2 className="text-xs font-semibold tracking-wider text-white">
                {t(lang, UI_COPY.footer.navigation.ar, UI_COPY.footer.navigation.fr)}
              </h2>
              <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm text-[#96999D]">
                {navItems.map((item) => (
                  <li key={item.path}>
                    <a
                      href={item.path}
                      onClick={(e) => handleLinkClick(item.path, e)}
                      className="hover:text-white transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3 space-y-4">
              <h2 className="text-xs font-semibold tracking-wider text-white">
                {t(lang, UI_COPY.footer.connect.ar, UI_COPY.footer.connect.fr)}
              </h2>
              <div className="flex flex-col gap-2.5 text-sm text-[#96999D]">
                <a
                  href={fbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-white hover:text-[#ED1C2E] transition-colors"
                >
                  <span>{t(lang, UI_COPY.footer.facebookPage.ar, UI_COPY.footer.facebookPage.fr)}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                {settings.instagramUrl && (
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-white transition-colors"
                  >
                    <span>Instagram</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {settings.youtubeUrl && (
                  <a
                    href={settings.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-white transition-colors"
                  >
                    <span>YouTube</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {settings.email && <span className="text-[#96999D]">{settings.email}</span>}
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#96999D]">
            <p>{t(lang, UI_COPY.footer.rights.ar, UI_COPY.footer.rights.fr)}</p>
            <a
              href="/admin"
              onClick={(e) => handleLinkClick('/admin', e)}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              {t(lang, UI_COPY.nav.admin.ar, UI_COPY.nav.admin.fr)}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
