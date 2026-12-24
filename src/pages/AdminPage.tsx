import React, { useEffect, useState } from 'react';
import {
  FileText,
  FolderKanban,
  Handshake,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Pencil,
  Plus,
  Settings,
  Trash2,
  Wrench,
} from 'lucide-react';
import type {
  Article,
  AuthStatus,
  Category,
  ContactMessage,
  DashboardSummary,
  GalleryPhoto,
  Language,
  Partner,
  Project,
  ServiceItem,
  SiteSettings,
} from '../types';
import { api, getAuthToken, setAuthToken } from '../lib/api';
import { t, UI_COPY } from '../lib/i18n';
import { formatDate } from '../lib/media';
import { ImageInput, MultiImageUploader } from '../components/admin/ImageInput';
import { RichTextEditor } from '../components/admin/RichTextEditor';

type AdminTab =
  | 'overview'
  | 'projects'
  | 'articles'
  | 'services'
  | 'gallery'
  | 'partners'
  | 'messages'
  | 'settings';

interface AdminPageProps {
  lang: Language;
  onSiteDataUpdated: () => Promise<void>;
  onNavigate: (path: string) => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({
  lang,
  onSiteDataUpdated,
  onNavigate,
}) => {
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [gallery, setGallery] = useState<GalleryPhoto[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [toast, setToast] = useState('');

  // Editors state
  const [editingProject, setEditingProject] = useState<Partial<Project> | null>(null);
  const [editingArticle, setEditingArticle] = useState<Partial<Article> | null>(null);
  const [editingService, setEditingService] = useState<Partial<ServiceItem> | null>(null);
  const [editingPartner, setEditingPartner] = useState<Partial<Partner> | null>(null);
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [newGalleryTitleAr, setNewGalleryTitleAr] = useState('');
  const [newGalleryTitleFr, setNewGalleryTitleFr] = useState('');

  const flashToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const loadAdminData = async () => {
    const data = await api.adminBootstrap();
    setSummary(data.summary);
    setCategories(data.categories);
    setProjects(data.projects);
    setArticles(data.articles);
    setServices(data.services);
    setGallery(data.gallery);
    setPartners(data.partners);
    setMessages(data.messages);
    setSettings(data.settings);
  };

  useEffect(() => {
    void (async () => {
      try {
        const status = await api.authStatus();
        setAuthStatus(status);
        if (status.authenticated && getAuthToken()) {
          await loadAdminData();
        }
      } catch {
        setAuthStatus({ needsSetup: false, envOverride: false, authenticated: false, adminEmail: null });
      }
    })();
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = authStatus?.needsSetup
        ? await api.authSetup({ email: email.trim(), password })
        : await api.authLogin({ email: email.trim(), password });
      setAuthToken(res.token);
      setAuthStatus({
        needsSetup: false,
        envOverride: Boolean(authStatus?.envOverride),
        authenticated: true,
        adminEmail: res.adminEmail,
      });
      setPassword('');
      await loadAdminData();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : t(lang, 'تعذّر تسجيل الدخول.', 'Échec de connexion.'));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setAuthToken(null);
    setAuthStatus((prev) => (prev ? { ...prev, authenticated: false, adminEmail: null } : null));
  };

  const refreshAll = async (msg: string) => {
    await loadAdminData();
    await onSiteDataUpdated();
    flashToast(msg);
  };

  // -------------------------
  // AUTH / SETUP GATE
  // -------------------------
  if (!authStatus) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#F7F7F7] px-4">
        <p className="text-sm text-[#5A5D61]">{t(lang, UI_COPY.labels.loading.ar, UI_COPY.labels.loading.fr)}</p>
      </div>
    );
  }

  if (!authStatus.authenticated) {
    return (
      <section className="min-h-[75vh] bg-[#1C1C1C] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md bg-white border border-white/20 p-8 space-y-6">
          <div className="space-y-2 border-b border-[#E4E4E5] pb-5">
            <p className="text-xs font-semibold tracking-wider text-[#ED1C2E]">
              جورنالوڨ | JOURNALOG
            </p>
            <h1 className="font-editorial-display text-2xl font-bold text-[#1C1C1C]">
              {authStatus.needsSetup
                ? t(lang, 'إعداد حساب المشرف لأول مرة', 'Configuration initiale de l’administrateur')
                : t(lang, 'دخول لوحة التحكم', 'Connexion à l’administration')}
            </h1>
            <p className="text-xs leading-relaxed text-[#5A5D61]">
              {authStatus.needsSetup
                ? t(
                    lang,
                    'اختر بريدًا إلكترونيًا وكلمة مرور قوية (8 أحرف على الأقل) لتأمين لوحة التحكم. سيُغلق هذا الإعداد تلقائيًا بعد الحفظ.',
                    'Choisissez une adresse e-mail et un mot de passe (8 caractères minimum) pour sécuriser l’espace d’administration.'
                  )
                : t(
                    lang,
                    'مساحة خاصّة بإدارة المحتوى والمقالات والصور.',
                    'Espace privé réservé à la gestion des contenus éditoriaux et médias.'
                  )}
            </p>
          </div>

          {authError && (
            <div role="alert" className="border border-[#ED1C2E] bg-[#ED1C2E]/5 p-3 text-xs font-medium text-[#ED1C2E]">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {(!authStatus.envOverride || authStatus.needsSetup) && (
              <div>
                <label className="block text-xs font-semibold text-[#1C1C1C] mb-1.5">
                  {t(lang, 'البريد الإلكتروني', 'Adresse e-mail')}
                </label>
                <input
                  type="email"
                  required
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full min-h-[44px] border border-[#E4E4E5] px-3 text-sm focus:outline-none focus:border-[#1C1C1C]"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-[#1C1C1C] mb-1.5">
                {t(lang, 'كلمة المرور', 'Mot de passe')}
              </label>
              <input
                type="password"
                required
                minLength={authStatus.needsSetup ? 8 : 1}
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full min-h-[44px] border border-[#E4E4E5] px-3 text-sm focus:outline-none focus:border-[#1C1C1C]"
              />
            </div>
            <button
              type="submit"
              disabled={authLoading}
              className="w-full min-h-[48px] bg-[#ED1C2E] text-white text-sm font-semibold hover:bg-[#C91424] transition-colors cursor-pointer disabled:opacity-60"
            >
              {authLoading
                ? t(lang, 'جارٍ التحقق...', 'Vérification...')
                : authStatus.needsSetup
                ? t(lang, 'إنشاء حساب المشرف والدخول', 'Créer le compte administrateur')
                : t(lang, 'تسجيل الدخول', 'Se connecter')}
            </button>
          </form>

          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="w-full text-center text-xs text-[#5A5D61] hover:text-[#1C1C1C] cursor-pointer"
          >
            {t(lang, 'العودة إلى الموقع العام', 'Retour au site public')}
          </button>
        </div>
      </section>
    );
  }

  // -------------------------
  // HELPERS FOR CRUD
  // -------------------------
  const projectCats = categories.filter((c) => c.type === 'project');
  const articleCats = categories.filter((c) => c.type === 'article');

  const navTabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: t(lang, 'نظرة عامة', 'Vue d’ensemble'), icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'projects', label: t(lang, 'المشاريع', 'Projets'), icon: <FolderKanban className="h-4 w-4" /> },
    { id: 'articles', label: t(lang, 'المقالات', 'Articles'), icon: <FileText className="h-4 w-4" /> },
    { id: 'services', label: t(lang, 'الخدمات', 'Services'), icon: <Wrench className="h-4 w-4" /> },
    { id: 'gallery', label: t(lang, 'المعرض', 'Galerie'), icon: <ImageIcon className="h-4 w-4" /> },
    { id: 'partners', label: t(lang, 'الشركاء', 'Partenaires'), icon: <Handshake className="h-4 w-4" /> },
    { id: 'messages', label: t(lang, 'الرسائل', 'Messages'), icon: <Mail className="h-4 w-4" /> },
    { id: 'settings', label: t(lang, 'الإعدادات', 'Paramètres'), icon: <Settings className="h-4 w-4" /> },
  ];

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    const payload = {
      title_ar: editingProject.title_ar || '',
      title_fr: editingProject.title_fr || '',
      summary_ar: editingProject.summary_ar || '',
      summary_fr: editingProject.summary_fr || '',
      description_ar: editingProject.description_ar || '',
      description_fr: editingProject.description_fr || '',
      categorySlug: editingProject.categorySlug || projectCats[0]?.slug || 'evenements-culturels',
      eventDate: editingProject.eventDate || new Date().toISOString().slice(0, 10),
      location_ar: editingProject.location_ar || '',
      location_fr: editingProject.location_fr || '',
      partner_ar: editingProject.partner_ar || '',
      partner_fr: editingProject.partner_fr || '',
      coverImage: editingProject.coverImage || '',
      gallery: editingProject.gallery || [],
      videos: editingProject.videos || [],
      status: editingProject.status || 'published',
      featured: Boolean(editingProject.featured),
      isDemo: Boolean(editingProject.isDemo),
      relatedArticleIds: editingProject.relatedArticleIds || [],
    };
    if (editingProject.id) {
      await api.updateProject(editingProject.id, payload);
    } else {
      await api.createProject(payload);
    }
    setEditingProject(null);
    await refreshAll(t(lang, 'تم حفظ المشروع بنجاح.', 'Projet enregistré.'));
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle) return;
    const payload = {
      title_ar: editingArticle.title_ar || '',
      title_fr: editingArticle.title_fr || '',
      excerpt_ar: editingArticle.excerpt_ar || '',
      excerpt_fr: editingArticle.excerpt_fr || '',
      content_ar: editingArticle.content_ar || '',
      content_fr: editingArticle.content_fr || '',
      author: editingArticle.author || t(lang, 'هيئة التحرير', 'La Rédaction'),
      categorySlug: editingArticle.categorySlug || articleCats[0]?.slug || 'actualites-culturelles',
      coverImage: editingArticle.coverImage || '',
      gallery: editingArticle.gallery || [],
      publishedAt: editingArticle.publishedAt || new Date().toISOString().slice(0, 10),
      status: editingArticle.status || 'published',
      featured: Boolean(editingArticle.featured),
      isDemo: Boolean(editingArticle.isDemo),
    };
    if (editingArticle.id) {
      await api.updateArticle(editingArticle.id, payload);
    } else {
      await api.createArticle(payload);
    }
    setEditingArticle(null);
    await refreshAll(t(lang, 'تم حفظ المقال بنجاح.', 'Article enregistré.'));
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    const payload = {
      title_ar: editingService.title_ar || '',
      title_fr: editingService.title_fr || '',
      summary_ar: editingService.summary_ar || '',
      summary_fr: editingService.summary_fr || '',
      description_ar: editingService.description_ar || '',
      description_fr: editingService.description_fr || '',
      image: editingService.image || '',
      confirmed: Boolean(editingService.confirmed),
      order: Number(editingService.order ?? 10),
    };
    if (editingService.id) {
      await api.updateService(editingService.id, payload);
    } else {
      await api.createService(payload);
    }
    setEditingService(null);
    await refreshAll(t(lang, 'تم حفظ الخدمة.', 'Service enregistré.'));
  };

  const handleSavePartner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPartner) return;
    const payload = {
      name: editingPartner.name || '',
      logoUrl: editingPartner.logoUrl || '',
      websiteUrl: editingPartner.websiteUrl || '',
      description_ar: editingPartner.description_ar || '',
      description_fr: editingPartner.description_fr || '',
      order: Number(editingPartner.order ?? 10),
    };
    if (editingPartner.id) {
      await api.updatePartner(editingPartner.id, payload);
    } else {
      await api.createPartner(payload);
    }
    setEditingPartner(null);
    await refreshAll(t(lang, 'تم حفظ الشريك.', 'Partenaire enregistré.'));
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    await api.updateSettings(settings);
    await refreshAll(t(lang, 'تم حفظ إعدادات الموقع.', 'Paramètres mis à jour.'));
  };

  return (
    <div className="min-h-[80vh] bg-[#F7F7F7]">
      {/* Admin Sub-Header */}
      <div className="bg-[#141414] text-white border-b border-white/10">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-[#ED1C2E]">
              {t(lang, 'لوحة إدارة المحتوى', 'Tableau de bord CMS')}
            </p>
            <p className="text-xs text-[#96999D]" dir="ltr">
              {authStatus.adminEmail}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {toast && (
              <span className="text-xs font-medium text-white bg-[#ED1C2E] px-3 py-1.5">
                {toast}
              </span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[38px] items-center gap-2 border border-white/25 px-3.5 text-xs font-semibold text-white hover:bg-white hover:text-[#1C1C1C] transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{t(lang, 'خروج', 'Déconnexion')}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav className="bg-white border border-[#E4E4E5] flex lg:flex-col overflow-x-auto lg:overflow-visible">
            {navTabs.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setEditingProject(null);
                  setEditingArticle(null);
                  setEditingService(null);
                  setEditingPartner(null);
                }}
                className={`flex items-center gap-3 px-4 py-3.5 text-sm font-medium whitespace-nowrap border-b border-[#E4E4E5] last:border-b-0 text-start transition-colors cursor-pointer ${
                  tab === item.id
                    ? 'bg-[#1C1C1C] text-white'
                    : 'text-[#1C1C1C] hover:bg-[#F7F7F7]'
                }`}
              >
                <span className={tab === item.id ? 'text-[#ED1C2E]' : 'text-[#5A5D61]'}>{item.icon}</span>
                <span>{item.label}</span>
                {item.id === 'messages' && (summary?.unreadMessages || 0) > 0 && (
                  <span className="ms-auto tabular-nums text-xs font-semibold text-[#ED1C2E]">
                    {summary?.unreadMessages}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Workspace Panel */}
        <div className="lg:col-span-9 space-y-6">
          {/* A. OVERVIEW */}
          {tab === 'overview' && summary && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white border border-[#E4E4E5] p-5">
                  <p className="text-xs text-[#5A5D61] mb-2">
                    {t(lang, 'المقالات المنشورة', 'Articles publiés')}
                  </p>
                  <p className="text-3xl font-bold tabular-nums text-[#1C1C1C]">
                    {summary.publishedArticles}
                  </p>
                </div>
                <div className="bg-white border border-[#E4E4E5] p-5">
                  <p className="text-xs text-[#5A5D61] mb-2">
                    {t(lang, 'المشاريع المنشورة', 'Projets publiés')}
                  </p>
                  <p className="text-3xl font-bold tabular-nums text-[#1C1C1C]">
                    {summary.publishedProjects}
                  </p>
                </div>
                <div className="bg-white border border-[#E4E4E5] p-5">
                  <p className="text-xs text-[#5A5D61] mb-2">
                    {t(lang, 'إجمالي الصور', 'Photographies')}
                  </p>
                  <p className="text-3xl font-bold tabular-nums text-[#1C1C1C]">
                    {summary.totalPhotos}
                  </p>
                </div>
                <div className="bg-white border border-[#E4E4E5] p-5">
                  <p className="text-xs text-[#5A5D61] mb-2">
                    {t(lang, 'المسوّدات', 'Brouillons')}
                  </p>
                  <p className="text-3xl font-bold tabular-nums text-[#ED1C2E]">
                    {summary.draftArticles + summary.draftProjects}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-[#E4E4E5] p-6 space-y-4">
                <h2 className="text-sm font-bold text-[#1C1C1C]">
                  {t(lang, 'النشاط الأخير', 'Activité récente')}
                </h2>
                <div className="divide-y divide-[#E4E4E5]">
                  {summary.recentActivity.map((act) => (
                    <div key={act.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <span className="text-[#1C1C1C]">
                        <strong className="font-semibold">{act.action}</strong> — {act.entityTitle}
                      </span>
                      <span className="text-[#96999D] tabular-nums">{formatDate(act.createdAt, lang)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* B. MANAGE PROJECTS */}
          {tab === 'projects' && (
            <div className="bg-white border border-[#E4E4E5] p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E5] pb-4">
                <h2 className="font-editorial-display text-2xl font-bold text-[#1C1C1C]">
                  {t(lang, 'إدارة المشاريع والتغطيات', 'Gestion des projets')}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingProject({
                      title_ar: '',
                      title_fr: '',
                      summary_ar: '',
                      summary_fr: '',
                      description_ar: '',
                      description_fr: '',
                      categorySlug: projectCats[0]?.slug || 'evenements-culturels',
                      eventDate: new Date().toISOString().slice(0, 10),
                      location_ar: '',
                      location_fr: '',
                      partner_ar: '',
                      partner_fr: '',
                      coverImage: '',
                      gallery: [],
                      videos: [],
                      status: 'published',
                      featured: false,
                      isDemo: false,
                      relatedArticleIds: [],
                    })
                  }
                  className="inline-flex min-h-[42px] items-center gap-2 bg-[#ED1C2E] px-4 text-xs font-semibold text-white cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t(lang, 'مشروع جديد', 'Nouveau projet')}</span>
                </button>
              </div>

              {editingProject ? (
                <form onSubmit={handleSaveProject} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t(lang, 'العنوان بالعربية *', 'Titre (AR) *')}</label>
                      <input
                        required
                        dir="rtl"
                        value={editingProject.title_ar || ''}
                        onChange={(e) => setEditingProject({ ...editingProject, title_ar: e.target.value })}
                        className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t(lang, 'العنوان بالفرنسية *', 'Titre (FR) *')}</label>
                      <input
                        required
                        dir="ltr"
                        value={editingProject.title_fr || ''}
                        onChange={(e) => setEditingProject({ ...editingProject, title_fr: e.target.value })}
                        className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t(lang, 'التصنيف', 'Catégorie')}</label>
                      <select
                        value={editingProject.categorySlug}
                        onChange={(e) => setEditingProject({ ...editingProject, categorySlug: e.target.value })}
                        className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm bg-white"
                      >
                        {projectCats.map((cat) => (
                          <option key={cat.id} value={cat.slug}>
                            {t(lang, cat.name_ar, cat.name_fr)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t(lang, 'التاريخ', 'Date')}</label>
                      <input
                        type="date"
                        value={editingProject.eventDate || ''}
                        onChange={(e) => setEditingProject({ ...editingProject, eventDate: e.target.value })}
                        className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t(lang, 'الحالة', 'Statut')}</label>
                      <select
                        value={editingProject.status}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, status: e.target.value as 'published' | 'draft' })
                        }
                        className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm bg-white"
                      >
                        <option value="published">{t(lang, UI_COPY.labels.published.ar, UI_COPY.labels.published.fr)}</option>
                        <option value="draft">{t(lang, UI_COPY.labels.draft.ar, UI_COPY.labels.draft.fr)}</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t(lang, 'المكان (عربي)', 'Lieu (AR)')}</label>
                      <input
                        dir="rtl"
                        value={editingProject.location_ar || ''}
                        onChange={(e) => setEditingProject({ ...editingProject, location_ar: e.target.value })}
                        className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t(lang, 'المكان (فرنسي)', 'Lieu (FR)')}</label>
                      <input
                        dir="ltr"
                        value={editingProject.location_fr || ''}
                        onChange={(e) => setEditingProject({ ...editingProject, location_fr: e.target.value })}
                        className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t(lang, 'الشريك / المنظمة (عربي)', 'Partenaire (AR)')}</label>
                      <input
                        dir="rtl"
                        value={editingProject.partner_ar || ''}
                        onChange={(e) => setEditingProject({ ...editingProject, partner_ar: e.target.value })}
                        className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t(lang, 'الشريك / المنظمة (فرنسي)', 'Partenaire (FR)')}</label>
                      <input
                        dir="ltr"
                        value={editingProject.partner_fr || ''}
                        onChange={(e) => setEditingProject({ ...editingProject, partner_fr: e.target.value })}
                        className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t(lang, 'ملخّص (عربي)', 'Résumé (AR)')}</label>
                      <textarea
                        rows={2}
                        dir="rtl"
                        value={editingProject.summary_ar || ''}
                        onChange={(e) => setEditingProject({ ...editingProject, summary_ar: e.target.value })}
                        className="w-full border border-[#E4E4E5] p-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t(lang, 'ملخّص (فرنسي)', 'Résumé (FR)')}</label>
                      <textarea
                        rows={2}
                        dir="ltr"
                        value={editingProject.summary_fr || ''}
                        onChange={(e) => setEditingProject({ ...editingProject, summary_fr: e.target.value })}
                        className="w-full border border-[#E4E4E5] p-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t(lang, 'الوصف الكامل (عربي)', 'Description (AR)')}</label>
                      <textarea
                        rows={4}
                        dir="rtl"
                        value={editingProject.description_ar || ''}
                        onChange={(e) => setEditingProject({ ...editingProject, description_ar: e.target.value })}
                        className="w-full border border-[#E4E4E5] p-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t(lang, 'الوصف الكامل (فرنسي)', 'Description (FR)')}</label>
                      <textarea
                        rows={4}
                        dir="ltr"
                        value={editingProject.description_fr || ''}
                        onChange={(e) => setEditingProject({ ...editingProject, description_fr: e.target.value })}
                        className="w-full border border-[#E4E4E5] p-3 text-sm"
                      />
                    </div>
                  </div>

                  <ImageInput
                    label={t(lang, 'صورة الغلاف', 'Image de couverture')}
                    value={editingProject.coverImage || ''}
                    lang={lang}
                    onChange={(coverImage) => setEditingProject({ ...editingProject, coverImage })}
                  />

                  <div className="space-y-3 border-t border-[#E4E4E5] pt-4">
                    <span className="block text-xs font-semibold">
                      {t(lang, 'معرض صور المشروع', 'Galerie multi-images du projet')}
                    </span>
                    <MultiImageUploader
                      label={t(lang, 'إضافة صور متعددة من الجهاز', 'Ajouter plusieurs photos')}
                      lang={lang}
                      onUploaded={(urls) =>
                        setEditingProject({
                          ...editingProject,
                          gallery: [
                            ...(editingProject.gallery || []),
                            ...urls.map((url) => ({ url, caption_ar: '', caption_fr: '' })),
                          ],
                        })
                      }
                    />
                    {(editingProject.gallery || []).length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {(editingProject.gallery || []).map((g, i) => (
                          <div key={`${g.url}-${i}`} className="border border-[#E4E4E5] p-1 space-y-1">
                            <img src={g.url} alt="" className="h-20 w-full object-cover" />
                            <button
                              type="button"
                              onClick={() =>
                                setEditingProject({
                                  ...editingProject,
                                  gallery: (editingProject.gallery || []).filter((_, idx) => idx !== i),
                                })
                              }
                              className="w-full text-[11px] text-[#ED1C2E] cursor-pointer"
                            >
                              {t(lang, 'حذف', 'Retirer')}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Video embeds */}
                  <div className="space-y-3 border-t border-[#E4E4E5] pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold">{t(lang, 'روابط الفيديو المدمجة', 'Vidéos intégrées')}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProject({
                            ...editingProject,
                            videos: [...(editingProject.videos || []), { url: '', title_ar: '', title_fr: '' }],
                          })
                        }
                        className="text-xs font-semibold text-[#ED1C2E] cursor-pointer"
                      >
                        + {t(lang, 'إضافة فيديو', 'Ajouter une vidéo')}
                      </button>
                    </div>
                    {(editingProject.videos || []).map((vid, idx) => (
                      <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                        <input
                          dir="ltr"
                          placeholder="https://youtube.com/watch?v=..."
                          value={vid.url}
                          onChange={(e) => {
                            const next = [...(editingProject.videos || [])];
                            next[idx] = { ...next[idx], url: e.target.value };
                            setEditingProject({ ...editingProject, videos: next });
                          }}
                          className="sm:col-span-5 min-h-[38px] border border-[#E4E4E5] px-2.5 text-xs"
                        />
                        <input
                          placeholder={t(lang, 'عنوان (عربي)', 'Titre (AR)')}
                          value={vid.title_ar}
                          onChange={(e) => {
                            const next = [...(editingProject.videos || [])];
                            next[idx] = { ...next[idx], title_ar: e.target.value };
                            setEditingProject({ ...editingProject, videos: next });
                          }}
                          className="sm:col-span-3 min-h-[38px] border border-[#E4E4E5] px-2.5 text-xs"
                        />
                        <input
                          placeholder={t(lang, 'عنوان (فرنسي)', 'Titre (FR)')}
                          value={vid.title_fr}
                          onChange={(e) => {
                            const next = [...(editingProject.videos || [])];
                            next[idx] = { ...next[idx], title_fr: e.target.value };
                            setEditingProject({ ...editingProject, videos: next });
                          }}
                          className="sm:col-span-3 min-h-[38px] border border-[#E4E4E5] px-2.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEditingProject({
                              ...editingProject,
                              videos: (editingProject.videos || []).filter((_, i) => i !== idx),
                            })
                          }
                          className="sm:col-span-1 text-[#ED1C2E] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-6 text-xs">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProject.featured)}
                        onChange={(e) => setEditingProject({ ...editingProject, featured: e.target.checked })}
                      />
                      <span>{t(lang, 'عرض في الصفحة الرئيسية', 'Mettre en avant sur l’accueil')}</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProject.isDemo)}
                        onChange={(e) => setEditingProject({ ...editingProject, isDemo: e.target.checked })}
                      />
                      <span>{t(lang, 'تمييز كمحتوى تجريبي', 'Marquer comme contenu de démonstration')}</span>
                    </label>
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-[#E4E4E5]">
                    <button type="submit" className="min-h-[44px] px-6 bg-[#ED1C2E] text-white text-xs font-semibold cursor-pointer">
                      {t(lang, 'حفظ المشروع', 'Enregistrer')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingProject(null)}
                      className="min-h-[44px] px-5 border border-[#E4E4E5] text-xs font-semibold cursor-pointer"
                    >
                      {t(lang, 'إلغاء', 'Annuler')}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="divide-y divide-[#E4E4E5]">
                  {projects.map((p) => (
                    <div key={p.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#5A5D61]">
                          <span className={p.status === 'published' ? 'text-[#1C1C1C] font-semibold' : 'text-[#ED1C2E]'}>
                            {p.status === 'published'
                              ? t(lang, UI_COPY.labels.published.ar, UI_COPY.labels.published.fr)
                              : t(lang, UI_COPY.labels.draft.ar, UI_COPY.labels.draft.fr)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{p.eventDate}</span>
                          {p.isDemo && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#96999D]">{t(lang, UI_COPY.labels.demo.ar, UI_COPY.labels.demo.fr)}</span>
                            </>
                          )}
                        </div>
                        <p className="font-bold text-sm text-[#1C1C1C]">{t(lang, p.title_ar, p.title_fr)}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditingProject(p)}
                          className="min-h-[36px] px-3 border border-[#E4E4E5] text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[#1C1C1C] cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>{t(lang, 'تعديل', 'Modifier')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await api.deleteProject(p.id);
                            await refreshAll(t(lang, 'تم حذف المشروع.', 'Projet supprimé.'));
                          }}
                          className="min-h-[36px] min-w-[36px] border border-[#E4E4E5] inline-flex items-center justify-center text-[#ED1C2E] hover:bg-[#ED1C2E] hover:text-white cursor-pointer"
                          aria-label="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* C. MANAGE ARTICLES */}
          {tab === 'articles' && (
            <div className="bg-white border border-[#E4E4E5] p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E5] pb-4">
                <h2 className="font-editorial-display text-2xl font-bold text-[#1C1C1C]">
                  {t(lang, 'إدارة المقالات والأخبار', 'Gestion des articles')}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingArticle({
                      title_ar: '',
                      title_fr: '',
                      excerpt_ar: '',
                      excerpt_fr: '',
                      content_ar: '<p></p>',
                      content_fr: '<p></p>',
                      author: t(lang, 'هيئة التحرير', 'La Rédaction'),
                      categorySlug: articleCats[0]?.slug || 'actualites-culturelles',
                      coverImage: '',
                      gallery: [],
                      publishedAt: new Date().toISOString().slice(0, 10),
                      status: 'draft',
                      featured: false,
                      isDemo: false,
                    })
                  }
                  className="inline-flex min-h-[42px] items-center gap-2 bg-[#ED1C2E] px-4 text-xs font-semibold text-white cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t(lang, 'مقال جديد', 'Nouvel article')}</span>
                </button>
              </div>

              {editingArticle ? (
                <form onSubmit={handleSaveArticle} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t(lang, 'العنوان (عربي) *', 'Titre (AR) *')}</label>
                      <input
                        required
                        dir="rtl"
                        value={editingArticle.title_ar || ''}
                        onChange={(e) => setEditingArticle({ ...editingArticle, title_ar: e.target.value })}
                        className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t(lang, 'العنوان (فرنسي) *', 'Titre (FR) *')}</label>
                      <input
                        required
                        dir="ltr"
                        value={editingArticle.title_fr || ''}
                        onChange={(e) => setEditingArticle({ ...editingArticle, title_fr: e.target.value })}
                        className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t(lang, 'الكاتب', 'Auteur')}</label>
                      <input
                        value={editingArticle.author || ''}
                        onChange={(e) => setEditingArticle({ ...editingArticle, author: e.target.value })}
                        className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t(lang, 'التصنيف', 'Catégorie')}</label>
                      <select
                        value={editingArticle.categorySlug}
                        onChange={(e) => setEditingArticle({ ...editingArticle, categorySlug: e.target.value })}
                        className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm bg-white"
                      >
                        {articleCats.map((cat) => (
                          <option key={cat.id} value={cat.slug}>
                            {t(lang, cat.name_ar, cat.name_fr)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t(lang, 'تاريخ النشر', 'Date')}</label>
                      <input
                        type="date"
                        value={editingArticle.publishedAt || ''}
                        onChange={(e) => setEditingArticle({ ...editingArticle, publishedAt: e.target.value })}
                        className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t(lang, 'الحالة', 'Statut')}</label>
                      <select
                        value={editingArticle.status}
                        onChange={(e) =>
                          setEditingArticle({ ...editingArticle, status: e.target.value as 'published' | 'draft' })
                        }
                        className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm bg-white"
                      >
                        <option value="published">{t(lang, UI_COPY.labels.published.ar, UI_COPY.labels.published.fr)}</option>
                        <option value="draft">{t(lang, UI_COPY.labels.draft.ar, UI_COPY.labels.draft.fr)}</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t(lang, 'مقتطف (عربي)', 'Extrait (AR)')}</label>
                      <textarea
                        rows={2}
                        dir="rtl"
                        value={editingArticle.excerpt_ar || ''}
                        onChange={(e) => setEditingArticle({ ...editingArticle, excerpt_ar: e.target.value })}
                        className="w-full border border-[#E4E4E5] p-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t(lang, 'مقتطف (فرنسي)', 'Extrait (FR)')}</label>
                      <textarea
                        rows={2}
                        dir="ltr"
                        value={editingArticle.excerpt_fr || ''}
                        onChange={(e) => setEditingArticle({ ...editingArticle, excerpt_fr: e.target.value })}
                        className="w-full border border-[#E4E4E5] p-3 text-sm"
                      />
                    </div>
                  </div>

                  <ImageInput
                    label={t(lang, 'الصورة الرئيسية للمقال', 'Image principale')}
                    value={editingArticle.coverImage || ''}
                    lang={lang}
                    onChange={(coverImage) => setEditingArticle({ ...editingArticle, coverImage })}
                  />

                  <RichTextEditor
                    label={t(lang, 'نص المقال بالعربية (محرّر منسّق)', 'Contenu en arabe (éditeur enrichi)')}
                    value={editingArticle.content_ar || ''}
                    dir="rtl"
                    lang={lang}
                    onChange={(content_ar) => setEditingArticle({ ...editingArticle, content_ar })}
                  />

                  <RichTextEditor
                    label={t(lang, 'نص المقال بالفرنسية (محرّر منسّق)', 'Contenu en français (éditeur enrichi)')}
                    value={editingArticle.content_fr || ''}
                    dir="ltr"
                    lang={lang}
                    onChange={(content_fr) => setEditingArticle({ ...editingArticle, content_fr })}
                  />

                  <div className="flex flex-wrap items-center gap-6 text-xs">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingArticle.featured)}
                        onChange={(e) => setEditingArticle({ ...editingArticle, featured: e.target.checked })}
                      />
                      <span>{t(lang, 'مقال مميّز', 'Article à la une')}</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingArticle.isDemo)}
                        onChange={(e) => setEditingArticle({ ...editingArticle, isDemo: e.target.checked })}
                      />
                      <span>{t(lang, 'محتوى تجريبي', 'Contenu de démonstration')}</span>
                    </label>
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-[#E4E4E5]">
                    <button type="submit" className="min-h-[44px] px-6 bg-[#ED1C2E] text-white text-xs font-semibold cursor-pointer">
                      {t(lang, 'حفظ المقال', 'Enregistrer')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingArticle(null)}
                      className="min-h-[44px] px-5 border border-[#E4E4E5] text-xs font-semibold cursor-pointer"
                    >
                      {t(lang, 'إلغاء', 'Annuler')}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="divide-y divide-[#E4E4E5]">
                  {articles.map((a) => (
                    <div key={a.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#5A5D61]">
                          <span className={a.status === 'published' ? 'text-[#1C1C1C] font-semibold' : 'text-[#ED1C2E]'}>
                            {a.status === 'published'
                              ? t(lang, UI_COPY.labels.published.ar, UI_COPY.labels.published.fr)
                              : t(lang, UI_COPY.labels.draft.ar, UI_COPY.labels.draft.fr)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{a.publishedAt}</span>
                          <span aria-hidden="true">·</span>
                          <span>{a.author}</span>
                        </div>
                        <p className="font-bold text-sm text-[#1C1C1C]">{t(lang, a.title_ar, a.title_fr)}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditingArticle(a)}
                          className="min-h-[36px] px-3 border border-[#E4E4E5] text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[#1C1C1C] cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>{t(lang, 'تعديل', 'Modifier')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await api.deleteArticle(a.id);
                            await refreshAll(t(lang, 'تم حذف المقال.', 'Article supprimé.'));
                          }}
                          className="min-h-[36px] min-w-[36px] border border-[#E4E4E5] inline-flex items-center justify-center text-[#ED1C2E] hover:bg-[#ED1C2E] hover:text-white cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* D. MANAGE SERVICES */}
          {tab === 'services' && (
            <div className="bg-white border border-[#E4E4E5] p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E5] pb-4">
                <h2 className="font-editorial-display text-2xl font-bold text-[#1C1C1C]">
                  {t(lang, 'إدارة الخدمات', 'Gestion des services')}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingService({
                      title_ar: '',
                      title_fr: '',
                      summary_ar: '',
                      summary_fr: '',
                      description_ar: '',
                      description_fr: '',
                      image: '',
                      confirmed: false,
                      order: services.length + 1,
                    })
                  }
                  className="inline-flex min-h-[42px] items-center gap-2 bg-[#ED1C2E] px-4 text-xs font-semibold text-white cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t(lang, 'إضافة خدمة', 'Ajouter un service')}</span>
                </button>
              </div>

              {editingService ? (
                <form onSubmit={handleSaveService} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      required
                      dir="rtl"
                      placeholder={t(lang, 'اسم الخدمة (عربي) *', 'Nom (AR) *')}
                      value={editingService.title_ar || ''}
                      onChange={(e) => setEditingService({ ...editingService, title_ar: e.target.value })}
                      className="min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                    />
                    <input
                      required
                      dir="ltr"
                      placeholder={t(lang, 'اسم الخدمة (فرنسي) *', 'Nom (FR) *')}
                      value={editingService.title_fr || ''}
                      onChange={(e) => setEditingService({ ...editingService, title_fr: e.target.value })}
                      className="min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                    />
                    <textarea
                      rows={2}
                      dir="rtl"
                      placeholder={t(lang, 'شرح مختصر (عربي)', 'Résumé (AR)')}
                      value={editingService.summary_ar || ''}
                      onChange={(e) => setEditingService({ ...editingService, summary_ar: e.target.value })}
                      className="border border-[#E4E4E5] p-3 text-sm"
                    />
                    <textarea
                      rows={2}
                      dir="ltr"
                      placeholder={t(lang, 'شرح مختصر (فرنسي)', 'Résumé (FR)')}
                      value={editingService.summary_fr || ''}
                      onChange={(e) => setEditingService({ ...editingService, summary_fr: e.target.value })}
                      className="border border-[#E4E4E5] p-3 text-sm"
                    />
                  </div>
                  <ImageInput
                    label={t(lang, 'صورة الخدمة', 'Image du service')}
                    value={editingService.image || ''}
                    lang={lang}
                    onChange={(image) => setEditingService({ ...editingService, image })}
                  />
                  <div className="flex flex-wrap items-center gap-6 text-xs">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingService.confirmed)}
                        onChange={(e) => setEditingService({ ...editingService, confirmed: e.target.checked })}
                      />
                      <span>{t(lang, 'خدمة مؤكدة ومتاحة للعموم', 'Service confirmé par l’équipe')}</span>
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <span>{t(lang, 'الترتيب:', 'Ordre :')}</span>
                      <input
                        type="number"
                        value={editingService.order ?? 1}
                        onChange={(e) => setEditingService({ ...editingService, order: Number(e.target.value) })}
                        className="w-20 min-h-[34px] border border-[#E4E4E5] px-2 tabular-nums"
                      />
                    </label>
                  </div>
                  <div className="flex items-center gap-3 pt-3">
                    <button type="submit" className="min-h-[42px] px-6 bg-[#ED1C2E] text-white text-xs font-semibold cursor-pointer">
                      {t(lang, 'حفظ', 'Enregistrer')}
                    </button>
                    <button type="button" onClick={() => setEditingService(null)} className="min-h-[42px] px-5 border border-[#E4E4E5] text-xs font-semibold cursor-pointer">
                      {t(lang, 'إلغاء', 'Annuler')}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="divide-y divide-[#E4E4E5]">
                  {services.map((s) => (
                    <div key={s.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-sm text-[#1C1C1C]">{t(lang, s.title_ar, s.title_fr)}</p>
                        <p className="text-xs text-[#5A5D61]">
                          {s.confirmed
                            ? t(lang, UI_COPY.labels.confirmedService.ar, UI_COPY.labels.confirmedService.fr)
                            : t(lang, UI_COPY.labels.pendingConfirmation.ar, UI_COPY.labels.pendingConfirmation.fr)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingService(s)}
                          className="min-h-[36px] px-3 border border-[#E4E4E5] text-xs font-semibold cursor-pointer"
                        >
                          {t(lang, 'تعديل', 'Modifier')}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await api.deleteService(s.id);
                            await refreshAll(t(lang, 'تم حذف الخدمة.', 'Service supprimé.'));
                          }}
                          className="min-h-[36px] min-w-[36px] border border-[#E4E4E5] inline-flex items-center justify-center text-[#ED1C2E] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* E. MANAGE GALLERY */}
          {tab === 'gallery' && (
            <div className="bg-white border border-[#E4E4E5] p-6 space-y-6">
              <h2 className="font-editorial-display text-2xl font-bold text-[#1C1C1C] border-b border-[#E4E4E5] pb-4">
                {t(lang, 'إدارة معرض الصور', 'Gestion de la galerie')}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <ImageInput
                    label={t(lang, 'إضافة صورة مفردة (رفع أو رابط)', 'Ajouter une photo (fichier ou URL)')}
                    value={newGalleryUrl}
                    lang={lang}
                    onChange={setNewGalleryUrl}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      dir="rtl"
                      placeholder={t(lang, 'عنوان (عربي)', 'Titre (AR)')}
                      value={newGalleryTitleAr}
                      onChange={(e) => setNewGalleryTitleAr(e.target.value)}
                      className="min-h-[38px] border border-[#E4E4E5] px-2.5 text-xs"
                    />
                    <input
                      dir="ltr"
                      placeholder={t(lang, 'عنوان (فرنسي)', 'Titre (FR)')}
                      value={newGalleryTitleFr}
                      onChange={(e) => setNewGalleryTitleFr(e.target.value)}
                      className="min-h-[38px] border border-[#E4E4E5] px-2.5 text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={!newGalleryUrl}
                    onClick={async () => {
                      await api.addGalleryPhoto({
                        url: newGalleryUrl,
                        title_ar: newGalleryTitleAr,
                        title_fr: newGalleryTitleFr,
                        caption_ar: newGalleryTitleAr,
                        caption_fr: newGalleryTitleFr,
                        categorySlug: 'reportages-photo',
                        projectId: null,
                      });
                      setNewGalleryUrl('');
                      setNewGalleryTitleAr('');
                      setNewGalleryTitleFr('');
                      await refreshAll(t(lang, 'تمت إضافة الصورة للمعرض.', 'Photo ajoutée.'));
                    }}
                    className="min-h-[42px] px-5 bg-[#ED1C2E] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    {t(lang, 'حفظ في المعرض', 'Publier dans la galerie')}
                  </button>
                </div>

                <div className="space-y-3">
                  <span className="block text-xs font-semibold text-[#1C1C1C]">
                    {t(lang, 'رفع دفعة صور مباشرة', 'Téléversement multiple rapide')}
                  </span>
                  <MultiImageUploader
                    label={t(lang, 'اختر عدة صور لإضافتها فورًا إلى المعرض', 'Sélectionner plusieurs images')}
                    lang={lang}
                    onUploaded={async (urls) => {
                      for (const url of urls) {
                        await api.addGalleryPhoto({
                          url,
                          title_ar: '',
                          title_fr: '',
                          caption_ar: '',
                          caption_fr: '',
                          categorySlug: 'reportages-photo',
                          projectId: null,
                        });
                      }
                      await refreshAll(t(lang, 'تم رفع الصور وحفظها في المعرض.', 'Photos ajoutées à la galerie.'));
                    }}
                  />
                </div>
              </div>

              {gallery.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 pt-6 border-t border-[#E4E4E5]">
                  {gallery.map((g) => (
                    <div key={g.id} className="border border-[#E4E4E5] bg-[#F7F7F7]">
                      <img src={g.url} alt={t(lang, g.title_ar, g.title_fr)} className="h-32 w-full object-cover" />
                      <div className="p-2 flex items-center justify-between gap-2">
                        <span className="text-[11px] truncate text-[#1C1C1C]">
                          {t(lang, g.title_ar, g.title_fr) || 'Photo'}
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            await api.deleteGalleryPhoto(g.id);
                            await refreshAll(t(lang, 'تم حذف الصورة.', 'Photo supprimée.'));
                          }}
                          className="text-[#ED1C2E] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* F. MANAGE PARTNERS */}
          {tab === 'partners' && (
            <div className="bg-white border border-[#E4E4E5] p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E5] pb-4">
                <h2 className="font-editorial-display text-2xl font-bold text-[#1C1C1C]">
                  {t(lang, 'إدارة الشركاء والجمعيات', 'Gestion des partenaires')}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingPartner({ name: '', logoUrl: '', websiteUrl: '', description_ar: '', description_fr: '', order: partners.length + 1 })
                  }
                  className="inline-flex min-h-[42px] items-center gap-2 bg-[#ED1C2E] px-4 text-xs font-semibold text-white cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t(lang, 'إضافة شريك', 'Ajouter un partenaire')}</span>
                </button>
              </div>

              {editingPartner ? (
                <form onSubmit={handleSavePartner} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      required
                      placeholder={t(lang, 'اسم الشريك / الجمعية *', 'Nom du partenaire *')}
                      value={editingPartner.name || ''}
                      onChange={(e) => setEditingPartner({ ...editingPartner, name: e.target.value })}
                      className="min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                    />
                    <input
                      type="url"
                      dir="ltr"
                      placeholder="https://..."
                      value={editingPartner.websiteUrl || ''}
                      onChange={(e) => setEditingPartner({ ...editingPartner, websiteUrl: e.target.value })}
                      className="min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                    />
                  </div>
                  <ImageInput
                    label={t(lang, 'شعار الشريك', 'Logo du partenaire')}
                    value={editingPartner.logoUrl || ''}
                    lang={lang}
                    onChange={(logoUrl) => setEditingPartner({ ...editingPartner, logoUrl })}
                  />
                  <div className="flex items-center gap-3">
                    <button type="submit" className="min-h-[42px] px-6 bg-[#ED1C2E] text-white text-xs font-semibold cursor-pointer">
                      {t(lang, 'حفظ', 'Enregistrer')}
                    </button>
                    <button type="button" onClick={() => setEditingPartner(null)} className="min-h-[42px] px-5 border border-[#E4E4E5] text-xs font-semibold cursor-pointer">
                      {t(lang, 'إلغاء', 'Annuler')}
                    </button>
                  </div>
                </form>
              ) : partners.length === 0 ? (
                <p className="text-sm text-[#5A5D61]">
                  {t(lang, UI_COPY.home.partnersEmpty.ar, UI_COPY.home.partnersEmpty.fr)}
                </p>
              ) : (
                <div className="divide-y divide-[#E4E4E5]">
                  {partners.map((p) => (
                    <div key={p.id} className="py-3 flex items-center justify-between gap-4">
                      <span className="font-bold text-sm">{p.name}</span>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => setEditingPartner(p)} className="px-3 py-1.5 border border-[#E4E4E5] text-xs cursor-pointer">
                          {t(lang, 'تعديل', 'Modifier')}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await api.deletePartner(p.id);
                            await refreshAll(t(lang, 'تم حذف الشريك.', 'Partenaire supprimé.'));
                          }}
                          className="p-2 text-[#ED1C2E] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* G. MESSAGES */}
          {tab === 'messages' && (
            <div className="bg-white border border-[#E4E4E5] p-6 space-y-4">
              <h2 className="font-editorial-display text-2xl font-bold text-[#1C1C1C] border-b border-[#E4E4E5] pb-4">
                {t(lang, 'الرسائل الواردة', 'Messages reçus')}
              </h2>
              {messages.length === 0 ? (
                <p className="text-sm text-[#5A5D61]">{t(lang, 'لا توجد رسائل حاليًا.', 'Aucun message pour le moment.')}</p>
              ) : (
                <div className="divide-y divide-[#E4E4E5]">
                  {messages.map((m) => (
                    <div key={m.id} className="py-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-bold text-sm text-[#1C1C1C]">
                          {m.subject} {!m.read && <span className="text-xs text-[#ED1C2E] font-semibold">· {t(lang, 'جديد', 'Nouveau')}</span>}
                        </p>
                        <span className="text-xs text-[#96999D]">{formatDate(m.createdAt, lang)}</span>
                      </div>
                      <p className="text-xs text-[#5A5D61]">
                        {m.name} ({m.email}) {m.organization ? `· ${m.organization}` : ''}
                      </p>
                      <p className="text-sm leading-relaxed text-[#1C1C1C] whitespace-pre-line">{m.message}</p>
                      <div className="flex items-center gap-3 pt-1">
                        {!m.read && (
                          <button
                            type="button"
                            onClick={async () => {
                              await api.markMessageRead(m.id);
                              await refreshAll(t(lang, 'تم تعليم الرسالة كمقروءة.', 'Message marqué comme lu.'));
                            }}
                            className="text-xs font-semibold text-[#1C1C1C] hover:text-[#ED1C2E] cursor-pointer"
                          >
                            {t(lang, 'تحديد كمقروء', 'Marquer comme lu')}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            await api.deleteMessage(m.id);
                            await refreshAll(t(lang, 'تم حذف الرسالة.', 'Message supprimé.'));
                          }}
                          className="text-xs font-semibold text-[#ED1C2E] cursor-pointer"
                        >
                          {t(lang, 'حذف', 'Supprimer')}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* H. SETTINGS */}
          {tab === 'settings' && settings && (
            <form onSubmit={handleSaveSettings} className="bg-white border border-[#E4E4E5] p-6 space-y-6">
              <h2 className="font-editorial-display text-2xl font-bold text-[#1C1C1C] border-b border-[#E4E4E5] pb-4">
                {t(lang, 'إعدادات الموقع', 'Paramètres du site')}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ImageInput
                  label={t(lang, 'شعار الموقع', 'Logo du site')}
                  value={settings.logoUrl}
                  lang={lang}
                  onChange={(logoUrl) => setSettings({ ...settings, logoUrl })}
                />
                <ImageInput
                  label={t(lang, 'صورة خلفية الواجهة الرئيسية', 'Image de fond du Hero')}
                  value={settings.heroImage}
                  lang={lang}
                  onChange={(heroImage) => setSettings({ ...settings, heroImage })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">{t(lang, 'العنوان الرئيسي (عربي)', 'Titre Hero (AR)')}</label>
                  <input
                    dir="rtl"
                    value={settings.heroHeadline_ar}
                    onChange={(e) => setSettings({ ...settings, heroHeadline_ar: e.target.value })}
                    className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t(lang, 'العنوان الرئيسي (فرنسي)', 'Titre Hero (FR)')}</label>
                  <input
                    dir="ltr"
                    value={settings.heroHeadline_fr}
                    onChange={(e) => setSettings({ ...settings, heroHeadline_fr: e.target.value })}
                    className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Facebook URL</label>
                  <input
                    dir="ltr"
                    value={settings.facebookUrl}
                    onChange={(e) => setSettings({ ...settings, facebookUrl: e.target.value })}
                    className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Instagram URL</label>
                  <input
                    dir="ltr"
                    value={settings.instagramUrl}
                    onChange={(e) => setSettings({ ...settings, instagramUrl: e.target.value })}
                    className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t(lang, 'البريد الإلكتروني الرسمي', 'E-mail officiel')}</label>
                  <input
                    dir="ltr"
                    value={settings.email}
                    onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                    className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t(lang, 'رقم الهاتف الرسمي', 'Téléphone officiel')}</label>
                  <input
                    dir="ltr"
                    value={settings.phone}
                    onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                    className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">SEO Title (AR)</label>
                  <input
                    dir="rtl"
                    value={settings.seoTitle_ar}
                    onChange={(e) => setSettings({ ...settings, seoTitle_ar: e.target.value })}
                    className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">SEO Title (FR)</label>
                  <input
                    dir="ltr"
                    value={settings.seoTitle_fr}
                    onChange={(e) => setSettings({ ...settings, seoTitle_fr: e.target.value })}
                    className="w-full min-h-[42px] border border-[#E4E4E5] px-3 text-sm"
                  />
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs">
                <span className="font-semibold">{t(lang, 'اللغة الافتراضية:', 'Langue par défaut :')}</span>
                <select
                  value={settings.defaultLang}
                  onChange={(e) => setSettings({ ...settings, defaultLang: e.target.value as Language })}
                  className="min-h-[38px] border border-[#E4E4E5] px-3 bg-white"
                >
                  <option value="ar">العربية (RTL)</option>
                  <option value="fr">Français (LTR)</option>
                </select>
              </div>

              <button type="submit" className="min-h-[46px] px-8 bg-[#ED1C2E] text-white text-sm font-semibold cursor-pointer">
                {t(lang, 'حفظ الإعدادات', 'Enregistrer les paramètres')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
