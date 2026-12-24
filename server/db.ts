import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  ActivityEntry,
  Article,
  Category,
  ContactMessage,
  GalleryPhoto,
  Partner,
  Project,
  ServiceItem,
  SiteSettings,
} from '../src/types.ts';

export interface AdminCredential {
  email: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
}

export interface DatabaseSchema {
  adminAuth: AdminCredential | null;
  categories: Category[];
  projects: Project[];
  articles: Article[];
  services: ServiceItem[];
  gallery: GalleryPhoto[];
  partners: Partner[];
  messages: ContactMessage[];
  activity: ActivityEntry[];
  settings: SiteSettings;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'journalog.json');
export const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

function nowIso(): string {
  return new Date().toISOString();
}

export function createSeedDatabase(): DatabaseSchema {
  const ts = nowIso();

  const categories: Category[] = [
    // Project / Portfolio categories (matching prompt spec)
    { id: 'cat-proj-1', slug: 'evenements-culturels', type: 'project', name_ar: 'تظاهرات ثقافية', name_fr: 'Événements culturels' },
    { id: 'cat-proj-2', slug: 'activites-associatives', type: 'project', name_ar: 'أنشطة جمعياتية', name_fr: 'Activités associatives' },
    { id: 'cat-proj-3', slug: 'conferences-presse', type: 'project', name_ar: 'ندوات ولقاءات صحفية', name_fr: 'Conférences et rencontres de presse' },
    { id: 'cat-proj-4', slug: 'initiatives-sociales', type: 'project', name_ar: 'مبادرات اجتماعية', name_fr: 'Initiatives sociales' },
    { id: 'cat-proj-5', slug: 'reportages-photo', type: 'project', name_ar: 'ربورتاجات مصوّرة', name_fr: 'Reportages photographiques' },
    { id: 'cat-proj-6', slug: 'couvertures-video', type: 'project', name_ar: 'تغطيات فيديو', name_fr: 'Couvertures vidéo' },
    // Article / News categories
    { id: 'cat-art-1', slug: 'actualites-culturelles', type: 'article', name_ar: 'أخبار ثقافية', name_fr: 'Actualités culturelles' },
    { id: 'cat-art-2', slug: 'actualites-associatives', type: 'article', name_ar: 'أخبار جمعياتية', name_fr: 'Actualités associatives' },
    { id: 'cat-art-3', slug: 'reportages-evenements', type: 'article', name_ar: 'تقارير التظاهرات', name_fr: 'Comptes rendus' },
    { id: 'cat-art-4', slug: 'conferences-presse', type: 'article', name_ar: 'ندوات صحفية', name_fr: 'Conférences de presse' },
  ];

  // Demonstration projects — clearly flagged as isDemo: true, with NO invented real Journalog events, partners, or photos.
  const projects: Project[] = [
    {
      id: 'proj-demo-1',
      slug: 'exemple-couverture-culturelle',
      title_ar: 'نموذج تغطية تظاهرة ثقافية (محتوى تجريبي)',
      title_fr: 'Exemple de couverture culturelle (Démonstration)',
      summary_ar: 'بطاقة عرض تجريبية توضّح كيف تظهر التغطيات الثقافية داخل ملف أعمال جورنالوڨ عند نشرها من لوحة التحكم.',
      summary_fr: 'Fiche de démonstration illustrant la présentation d’une couverture culturelle publiée depuis l’administration.',
      description_ar: 'هذا المشروع نموذج تجريبي قابل للاستبدال أو الحذف من لوحة التحكم. عند إضافة تغطية حقيقية، يمكن لفريق التحرير رفع صورة الغلاف، إدراج ألبوم صور متعدد، تضمين روابط الفيديو، وتحديد التاريخ والمكان والشريك إن وجد.',
      description_fr: 'Ce projet est un exemple de démonstration remplaçable ou supprimable depuis le tableau de bord. Lors de la publication d’une couverture réelle, l’équipe peut ajouter la photo de couverture, une galerie multi-images, des vidéos intégrées, la date, le lieu et le partenaire le cas échéant.',
      categorySlug: 'evenements-culturels',
      eventDate: '2026-01-01',
      location_ar: 'مكان العرض (يُحدّد من لوحة التحكم)',
      location_fr: 'Lieu à renseigner',
      partner_ar: '',
      partner_fr: '',
      coverImage: '',
      gallery: [],
      videos: [],
      status: 'published',
      featured: true,
      isDemo: true,
      relatedArticleIds: ['art-demo-1'],
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'proj-demo-2',
      slug: 'exemple-initiative-associative',
      title_ar: 'نموذج توثيق نشاط جمعياتي (محتوى تجريبي)',
      title_fr: 'Exemple de documentation associative (Démonstration)',
      summary_ar: 'مساحة مخصّصة لعرض المبادرات والأنشطة الجمعياتية في مختلف ولايات تونس بصياغة تحريرية موحّدة.',
      summary_fr: 'Espace dédié à la mise en valeur des initiatives associatives à travers les régions de Tunisie.',
      description_ar: 'يعرض هذا النموذج بنية صفحة المشروع الخاصة بالأنشطة الجمعياتية. يمكنك تعديل العنوان والنص وإضافة الصور الميدانية من جهازك أو عبر رابط مباشر من لوحة التحكم.',
      description_fr: 'Cet exemple illustre la structure d’une page projet associative. Vous pouvez modifier le titre, le contenu et téléverser vos photographies de terrain depuis votre appareil ou par URL.',
      categorySlug: 'activites-associatives',
      eventDate: '2026-01-02',
      location_ar: 'جهة تونس (يُحدّد من لوحة التحكم)',
      location_fr: 'Région à renseigner',
      partner_ar: '',
      partner_fr: '',
      coverImage: '',
      gallery: [],
      videos: [],
      status: 'published',
      featured: true,
      isDemo: true,
      relatedArticleIds: ['art-demo-2'],
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'proj-demo-3',
      slug: 'exemple-conference-presse',
      title_ar: 'نموذج تغطية ندوة صحفية (محتوى تجريبي)',
      title_fr: 'Exemple de conférence de presse (Démonstration)',
      summary_ar: 'نموذج تحريري لتوثيق الندوات واللقاءات الصحفية والمداخلات الرسمية مع إمكانية ربط المقالات ذات الصلة.',
      summary_fr: 'Modèle éditorial pour documenter les conférences et rencontres de presse avec liens vers les articles associés.',
      description_ar: 'بطاقة تجريبية لعرض تغطية الندوات الصحفية. تتيح هذه الصفحة تنظيم الصور، الفيديوهات والمقالات المرتبطة بالحدث في واجهة قراءة واضحة ومتجاوبة مع الهواتف.',
      description_fr: 'Fiche modèle pour la couverture des conférences de presse. Elle regroupe galerie photo, vidéos et articles liés dans une mise en page responsive.',
      categorySlug: 'conferences-presse',
      eventDate: '2026-01-03',
      location_ar: 'القاعة / المدينة (يُحدّد من لوحة التحكم)',
      location_fr: 'Ville / Salle à renseigner',
      partner_ar: '',
      partner_fr: '',
      coverImage: '',
      gallery: [],
      videos: [],
      status: 'published',
      featured: true,
      isDemo: true,
      relatedArticleIds: ['art-demo-3'],
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  // Demonstration articles — clearly labeled, never inventing real Journalog reports or authors.
  const articles: Article[] = [
    {
      id: 'art-demo-1',
      slug: 'article-demonstration-editorial-culturel',
      title_ar: 'نموذج مقال تحريري: كيف يُنشر المحتوى الثقافي على جورنالوڨ',
      title_fr: 'Article modèle : présentation d’une publication culturelle sur Journalog',
      excerpt_ar: 'هذا النص تجريبي لعرض تجربة القراءة الثنائية اللغة (عربي/فرنسي) قبل استبداله بمقالات هيئة التحرير الفعلية.',
      excerpt_fr: 'Texte de démonstration illustrant le confort de lecture bilingue avant la publication des articles de la rédaction.',
      content_ar:
        '<p><strong>محتوى تجريبي قابل للتعديل:</strong> يمثّل هذا المقال نموذجًا لتصميم صفحة القراءة داخل جريدة جورنالوڨ الإلكترونية. يمكنك تحرير العناوين، الفقرات، القوائم، الروابط وإضافة الصور مباشرة عبر محرّر النصوص في لوحة التحكم.</p>' +
        '<h2>دور المنصّة في مواكبة الحراك الثقافي</h2>' +
        '<p>جورنالوڨ هو جريدة إلكترونية تسعى لتغطية التظاهرات والندوات الصحفية المتعلقة بالأنشطة الثقافية والجمعياتية في مختلف أنحاء تونس. تهدف الجريدة إلى تقديم محتوى إعلامي متنوع يعكس الحراك المجتمعي والثقافي، مع التركيز على الأحداث التي تساهم في تطوير الثقافة.</p>' +
        '<ul><li>دعم كامل للاتجاه من اليمين إلى اليسار (العربية) ومن اليسار إلى اليمين (الفرنسية).</li><li>إمكانية حفظ المقالات كمسوّدات قبل نشرها للعموم.</li><li>أزرار مشاركة مباشرة عبر فيسبوك والمنصات الرقمية.</li></ul>',
      content_fr:
        '<p><strong>Contenu de démonstration modifiable :</strong> cet article illustre la mise en page de lecture de Journalog. Vous pouvez modifier les titres, paragraphes, listes, liens et insérer des photographies depuis l’éditeur du tableau de bord.</p>' +
        '<h2>Accompagner la dynamique culturelle et associative</h2>' +
        '<p>Journalog est un journal électronique dédié à la couverture des manifestations et conférences de presse liées aux activités culturelles et associatives à travers la Tunisie.</p>' +
        '<ul><li>Prise en charge complète de la lecture RTL en arabe et LTR en français.</li><li>Gestion des brouillons et de la publication en un clic.</li><li>Partage facilité sur Facebook et les réseaux sociaux.</li></ul>',
      author: 'هيئة التحرير / La Rédaction',
      categorySlug: 'actualites-culturelles',
      coverImage: '',
      gallery: [],
      publishedAt: '2026-01-01',
      status: 'published',
      featured: true,
      isDemo: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'art-demo-2',
      slug: 'article-demonstration-vie-associative',
      title_ar: 'نموذج تقرير جمعياتي: مساحة لتوثيق المبادرات الميدانية',
      title_fr: 'Compte rendu modèle : documenter les initiatives associatives',
      excerpt_ar: 'نموذج يعرض تنسيق التقارير المتعلقة بالأنشطة الجمعياتية والمجتمعية في تونس.',
      excerpt_fr: 'Exemple montrant la structure d’un compte rendu d’initiative associative ou sociale en Tunisie.',
      content_ar:
        '<p><strong>محتوى تجريبي:</strong> استبدل هذا النص بتقرير فعلي حول نشاط أو مبادرة جمعياتية. يمكنك إرفاق صورة رئيسية وصور تكميلية ليتم عرضها أسفل المقال.</p>',
      content_fr:
        '<p><strong>Contenu de démonstration :</strong> remplacez ce texte par un compte rendu authentique d’une activité associative. Vous pouvez joindre une image principale et une galerie complémentaire.</p>',
      author: 'هيئة التحرير / La Rédaction',
      categorySlug: 'actualites-associatives',
      coverImage: '',
      gallery: [],
      publishedAt: '2026-01-02',
      status: 'published',
      featured: false,
      isDemo: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'art-demo-3',
      slug: 'article-demonstration-conference-presse',
      title_ar: 'نموذج تغطية ندوة صحفية (مساحة تجريبية)',
      title_fr: 'Modèle de couverture de conférence de presse (Démonstration)',
      excerpt_ar: 'مثال لطريقة عرض تغطيات الندوات واللقاءات الصحفية مع ربطها بصفحة المشروع المقابلة.',
      excerpt_fr: 'Exemple de mise en forme d’une couverture de conférence de presse liée à une fiche réalisation.',
      content_ar:
        '<p><strong>محتوى تجريبي:</strong> عند نشر تغطية حقيقية لندوة صحفية، يمكن تحديد الكاتب والتاريخ والتصنيف وإضافة روابط المصادر الرسمية.</p>',
      content_fr:
        '<p><strong>Contenu de démonstration :</strong> lors d’une vraie couverture, renseignez l’auteur, la date, la catégorie et les liens officiels de la rencontre.</p>',
      author: 'هيئة التحرير / La Rédaction',
      categorySlug: 'conferences-presse',
      coverImage: '',
      gallery: [],
      publishedAt: '2026-01-03',
      status: 'published',
      featured: false,
      isDemo: true,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  // 7 service categories requested in prompt; confirmed = false until Journalog team confirms availability.
  const services: ServiceItem[] = [
    {
      id: 'srv-1',
      slug: 'couverture-mediatique-evenements',
      title_ar: 'التغطية الإعلامية للتظاهرات',
      title_fr: 'Couverture médiatique des événements',
      summary_ar: 'مواكبة إعلامية للتظاهرات الثقافية والفنية والمجتمعية في مختلف مناطق تونس.',
      summary_fr: 'Accompagnement médiatique des manifestations culturelles, artistiques et citoyennes en Tunisie.',
      description_ar: 'تهدف هذه الخدمة إلى تقديم تغطية منظمة تشمل الرصد الميداني ونشر المخرجات التحريرية على المنصة، وتبقى خاضعة لتأكيد فريق جورنالوڨ.',
      description_fr: 'Une couverture éditoriale structurée incluant le suivi de terrain et la publication sur la plateforme, sous réserve de confirmation par l’équipe Journalog.',
      image: '',
      confirmed: false,
      order: 1,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'srv-2',
      slug: 'couverture-conferences-presse',
      title_ar: 'تغطية الندوات واللقاءات الصحفية',
      title_fr: 'Couverture des conférences et rencontres de presse',
      summary_ar: 'توثيق المداخلات والإعلانات الرسمية خلال الندوات واللقاءات الصحفية الثقافية والجمعياتية.',
      summary_fr: 'Documentation des prises de parole et annonces lors des conférences et points presse culturels ou associatifs.',
      description_ar: 'يمكن تفعيل هذه الخدمة وتخصيص تفاصيلها مباشرة من لوحة التحكم بعد تأكيدها من الفريق.',
      description_fr: 'Les modalités détaillées de ce service sont administrables et activables depuis le tableau de bord.',
      image: '',
      confirmed: false,
      order: 2,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'srv-3',
      slug: 'reportages-activites-culturelles',
      title_ar: 'ربورتاجات حول الأنشطة الثقافية',
      title_fr: 'Reportages sur les activités culturelles',
      summary_ar: 'إعداد ربورتاجات ومواد صحفية معمّقة تعكس المشهد الثقافي والفاعلين فيه.',
      summary_fr: 'Réalisation de reportages éditoriaux mettant en lumière la scène culturelle et ses acteurs.',
      description_ar: 'صياغة تحريرية ثنائية اللغة تبرز قيمة المبادرات التي تساهم في تطوير الثقافة.',
      description_fr: 'Un traitement éditorial bilingue valorisant les initiatives contribuant au développement culturel.',
      image: '',
      confirmed: false,
      order: 3,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'srv-4',
      slug: 'couverture-initiatives-associatives',
      title_ar: 'تغطية المبادرات الجمعياتية',
      title_fr: 'Couverture des initiatives associatives',
      summary_ar: 'إبراز أنشطة الجمعيات ومشاريعها الميدانية ذات الأثر المجتمعي والثقافي.',
      summary_fr: 'Mise en visibilité des actions associatives et projets de terrain à impact culturel et social.',
      description_ar: 'تخضع جاهزية هذه الخدمة ومواعيدها لتأكيد فريق جورنالوڨ عند التواصل.',
      description_fr: 'Disponibilité et modalités confirmées directement par l’équipe Journalog sur demande.',
      image: '',
      confirmed: false,
      order: 4,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'srv-5',
      slug: 'production-contenus-photographiques',
      title_ar: 'إنتاج المحتوى الفوتوغرافي',
      title_fr: 'Production de contenus photographiques',
      summary_ar: 'توثيق بصري فوتوغرافي للتظاهرات والفعاليات بأسلوب صحفي واضح ومهني.',
      summary_fr: 'Captation photographique documentaire et éditoriale des événements et rencontres.',
      description_ar: 'تُعرض نماذج الأعمال المصوّرة في قسم المعرض وملف الأعمال فور رفعها من لوحة التحكم.',
      description_fr: 'Les reportages photographiques sont présentés dans la galerie et le portfolio dès leur mise en ligne.',
      image: '',
      confirmed: false,
      order: 5,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'srv-6',
      slug: 'production-contenus-video',
      title_ar: 'إنتاج محتوى الفيديو',
      title_fr: 'Production de contenus vidéo',
      summary_ar: 'إنجاز كبسولات وتغطيات فيديو قصيرة وميدانية للفعاليات الثقافية والجمعياتية.',
      summary_fr: 'Production de capsules et couvertures vidéo pour les événements culturels et associatifs.',
      description_ar: 'إمكانية تضمين الفيديوهات الرسمية مباشرة داخل صفحات التغطيات وملف الأعمال.',
      description_fr: 'Intégration directe des vidéos publiées au sein des fiches projets du portfolio.',
      image: '',
      confirmed: false,
      order: 6,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'srv-7',
      slug: 'redaction-publication-editoriale',
      title_ar: 'تحرير ونشر المحتوى الإعلامي',
      title_fr: 'Rédaction et publication de contenus éditoriaux',
      summary_ar: 'كتابة المقالات والبيانات والتقارير الصحفية ونشرها باللغتين العربية والفرنسية.',
      summary_fr: 'Rédaction et diffusion d’articles, comptes rendus et contenus éditoriaux en arabe et en français.',
      description_ar: 'تبقى قائمة الخدمات قابلة للإضافة أو التعديل أو الحذف في أي وقت من طرف الإدارة.',
      description_fr: 'La liste des services peut être modifiée, enrichie ou ajustée à tout moment depuis l’espace d’administration.',
      image: '',
      confirmed: false,
      order: 7,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const settings: SiteSettings = {
    siteName_ar: 'جورنالوڨ',
    siteName_fr: 'JOURNALOG',
    logoUrl: '/assets/aistudio/f1_a048c3f2.jpg',
    heroHeadline_ar: 'نواكب الحدث، نوثّق اللحظة، وننقل الحكاية.',
    heroHeadline_fr: 'Nous couvrons les événements, documentons les moments et racontons les histoires.',
    heroSubtitle_ar: 'منصّة إعلامية رقمية مخصّصة لتغطية التظاهرات الثقافية والجمعياتية والاجتماعية في مختلف أنحاء تونس.',
    heroSubtitle_fr: 'Une plateforme médiatique dédiée à la couverture des événements culturels, associatifs et sociaux en Tunisie.',
    heroImage: '',
    facebookUrl: 'https://www.facebook.com/profile.php?id=61558261255774',
    instagramUrl: '',
    youtubeUrl: '',
    email: '',
    phone: '',
    address_ar: '',
    address_fr: '',
    seoTitle_ar: 'جورنالوڨ | JOURNALOG — جريدة إلكترونية ثقافية وجمعياتية',
    seoTitle_fr: 'JOURNALOG | جورنالوڨ — Média culturel et associatif en Tunisie',
    seoDescription_ar:
      'جورنالوڨ هو جريدة إلكترونية تسعى لتغطية التظاهرات والندوات الصحفية المتعلقة بالأنشطة الثقافية والجمعياتية في مختلف أنحاء تونس.',
    seoDescription_fr:
      'Plateforme médiatique numérique dédiée à la couverture des événements culturels, associatifs et sociaux en Tunisie.',
    defaultLang: 'ar',
    featuredProjectIds: ['proj-demo-1', 'proj-demo-2', 'proj-demo-3'],
    featuredArticleIds: ['art-demo-1'],
  };

  return {
    adminAuth: null,
    categories,
    projects,
    articles,
    services,
    gallery: [],
    partners: [],
    messages: [],
    activity: [
      {
        id: 'act-init',
        action: 'Initialisation de la plateforme de démonstration',
        entityType: 'settings',
        entityTitle: 'JOURNALOG',
        createdAt: ts,
      },
    ],
    settings,
  };
}

let cachedDb: DatabaseSchema | null = null;
let writeQueue: Promise<void> = Promise.resolve();

function ensureDirs(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

export function loadDb(): DatabaseSchema {
  if (cachedDb) return cachedDb;
  ensureDirs();
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedDatabase();
    writeAtomicSync(seed);
    cachedDb = seed;
    return seed;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    const seed = createSeedDatabase();
    cachedDb = {
      adminAuth: parsed.adminAuth ?? null,
      categories: Array.isArray(parsed.categories) && parsed.categories.length > 0 ? parsed.categories : seed.categories,
      projects: Array.isArray(parsed.projects) ? parsed.projects : seed.projects,
      articles: Array.isArray(parsed.articles) ? parsed.articles : seed.articles,
      services: Array.isArray(parsed.services) ? parsed.services : seed.services,
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : [],
      partners: Array.isArray(parsed.partners) ? parsed.partners : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      activity: Array.isArray(parsed.activity) ? parsed.activity : [],
      settings: { ...seed.settings, ...(parsed.settings ?? {}) },
    };
    return cachedDb;
  } catch (err) {
    console.error('Failed to read database file, initializing fresh store:', err);
    const seed = createSeedDatabase();
    writeAtomicSync(seed);
    cachedDb = seed;
    return seed;
  }
}

function writeAtomicSync(data: DatabaseSchema): void {
  ensureDirs();
  const tmpPath = `${DB_PATH}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_PATH);
}

export function saveDb(data: DatabaseSchema): Promise<void> {
  cachedDb = data;
  writeQueue = writeQueue.then(async () => {
    try {
      ensureDirs();
      const tmpPath = `${DB_PATH}.${crypto.randomUUID()}.tmp`;
      await fs.promises.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
      await fs.promises.rename(tmpPath, DB_PATH);
    } catch (err) {
      console.error('Database write failed:', err);
      throw err;
    }
  });
  return writeQueue;
}

export function recordActivity(
  db: DatabaseSchema,
  action: string,
  entityType: ActivityEntry['entityType'],
  entityTitle: string
): void {
  db.activity.unshift({
    id: crypto.randomUUID(),
    action,
    entityType,
    entityTitle: entityTitle.slice(0, 120),
    createdAt: nowIso(),
  });
  if (db.activity.length > 30) {
    db.activity = db.activity.slice(0, 30);
  }
}

export function makeSlug(input: string, fallbackPrefix: string): string {
  const cleaned = input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
  if (cleaned) return cleaned;
  return `${fallbackPrefix}-${Date.now().toString(36)}`;
}

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

export function verifyPassword(password: string, storedHash: string, salt: string): boolean {
  const computed = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(storedHash, 'hex');
  if (computed.length !== expected.length) return false;
  return crypto.timingSafeEqual(computed, expected);
}
