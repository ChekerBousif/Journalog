import type { Language } from '../types';

export const BRAND_DESCRIPTION_AR =
  'جورنالوڨ هو جريدة إلكترونية تسعى لتغطية التظاهرات والندوات الصحفية المتعلقة بالأنشطة الثقافية والجمعياتية في مختلف أنحاء تونس. تهدف الجريدة إلى تقديم محتوى إعلامي متنوع يعكس الحراك المجتمعي والثقافي، مع التركيز على الأحداث التي تساهم في تطوير الثقافة.';

export const BRAND_DESCRIPTION_FR =
  'Journalog est un journal électronique qui couvre les manifestations et les conférences de presse liées aux activités culturelles et associatives à travers toute la Tunisie. La plateforme vise à produire un contenu médiatique diversifié reflétant la dynamique sociale et culturelle, avec une attention particulière portée aux événements contribuant au développement de la culture.';

export const OFFICIAL_FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=61558261255774';

export function t(lang: Language, ar: string, fr: string): string {
  return lang === 'ar' ? ar : fr;
}

export const UI_COPY = {
  nav: {
    home: { ar: 'الرئيسية', fr: 'Accueil' },
    about: { ar: 'من نحن', fr: 'À propos' },
    services: { ar: 'خدماتنا', fr: 'Nos services' },
    portfolio: { ar: 'أعمالنا', fr: 'Nos réalisations' },
    news: { ar: 'الأخبار', fr: 'Actualités' },
    contact: { ar: 'اتصل بنا', fr: 'Contact' },
    admin: { ar: 'الإدارة', fr: 'Administration' },
    menu: { ar: 'القائمة', fr: 'Menu' },
    close: { ar: 'إغلاق', fr: 'Fermer' },
  },
  labels: {
    demo: { ar: 'محتوى تجريبي', fr: 'Contenu de démonstration' },
    draft: { ar: 'مسودة', fr: 'Brouillon' },
    published: { ar: 'منشور', fr: 'Publié' },
    pendingConfirmation: { ar: 'خاضع لتأكيد الفريق', fr: 'À confirmer par l’équipe' },
    confirmedService: { ar: 'خدمة مفعّلة', fr: 'Service confirmé' },
    viewDetails: { ar: 'عرض التفاصيل', fr: 'Voir les détails' },
    readArticle: { ar: 'قراءة المقال', fr: 'Lire l’article' },
    learnMore: { ar: 'المزيد من التفاصيل', fr: 'En savoir plus' },
    allCategories: { ar: 'الكل', fr: 'Toutes les catégories' },
    search: { ar: 'بحث...', fr: 'Rechercher...' },
    backToList: { ar: 'العودة إلى القائمة', fr: 'Retour à la liste' },
    share: { ar: 'مشاركة', fr: 'Partager' },
    copyLink: { ar: 'نسخ الرابط', fr: 'Copier le lien' },
    copied: { ar: 'تم النسخ', fr: 'Lien copié' },
    photoPlaceholderNote: {
      ar: 'مساحة مخصّصة للصورة الأصلية (تُرفع من لوحة التحكم)',
      fr: 'Emplacement réservé à la photographie originale (administration)',
    },
    noResults: { ar: 'لا توجد نتائج مطابقة.', fr: 'Aucun résultat trouvé.' },
    loading: { ar: 'جارٍ التحميل...', fr: 'Chargement...' },
  },
  home: {
    discoverWork: { ar: 'اكتشف أعمالنا', fr: 'Découvrir nos réalisations' },
    discoverServices: { ar: 'اكتشف خدماتنا', fr: 'Découvrir nos services' },
    aboutKicker: { ar: 'تعريف بالمنصّة', fr: 'À propos de Journalog' },
    aboutTitle: {
      ar: 'نبض الثقافة والحياة الجمعياتية في تونس',
      fr: 'Le pouls culturel et associatif en Tunisie',
    },
    aboutReadMore: { ar: 'اقرأ المزيد عن جورنالوڨ', fr: 'Découvrir notre approche' },
    featuredKicker: { ar: 'أبرز التغطيات', fr: 'Couvertures à la une' },
    featuredTitle: { ar: 'ملف الأعمال والتغطيات الميدانية', fr: 'Nos réalisations sélectionnées' },
    allWork: { ar: 'تصفّح كل الأعمال', fr: 'Toutes les réalisations' },
    servicesKicker: { ar: 'مجالات العمل', fr: 'Nos domaines d’intervention' },
    servicesTitle: { ar: 'الخدمات الإعلامية المقترحة', fr: 'Présentation des services' },
    servicesNote: {
      ar: 'تبقى جاهزية كل خدمة ومواعيدها خاضعة لتأكيد فريق جورنالوڨ مباشرة عبر لوحة التحكم أو عند التواصل.',
      fr: 'La disponibilité de chaque service est confirmée directement par l’équipe Journalog.',
    },
    allServices: { ar: 'استعرض كل الخدمات', fr: 'Voir tous les services' },
    latestNewsKicker: { ar: 'الجريدة الرقمية', fr: 'La rédaction' },
    latestNewsTitle: { ar: 'آخر المقالات والتقارير', fr: 'Dernières publications' },
    allNews: { ar: 'كل المقالات والأخبار', fr: 'Toutes les actualités' },
    galleryKicker: { ar: 'الذاكرة البصرية', fr: 'Galerie photographique' },
    galleryTitle: { ar: 'لقطات من التغطيات الميدانية', fr: 'Instantanés d’événements' },
    galleryEmpty: {
      ar: 'سيتم عرض الصور الموثّقة للتظاهرات والندوات فور إضافتها من لوحة التحكم.',
      fr: 'Les photographies authentiques des événements apparaîtront ici dès leur mise en ligne depuis le tableau de bord.',
    },
    partnersKicker: { ar: 'الشراكات والتعاون', fr: 'Partenaires et collaborations' },
    partnersTitle: { ar: 'الهيئات والجمعيات الشريكة', fr: 'Associations, institutions et partenaires' },
    partnersEmpty: {
      ar: 'يُعرض في هذا القسم الشركاء والجمعيات والمؤسسات الموثّقة التي يضيفها المشرف فقط.',
      fr: 'Seuls les partenaires, associations et institutions confirmés et ajoutés par l’administration sont affichés ici.',
    },
    ctaKicker: { ar: 'تعاون إعلامي', fr: 'Demande de couverture' },
    ctaTitle: {
      ar: 'هل تنظّمون تظاهرة ثقافية أو نشاطًا جمعياتيًا؟',
      fr: 'Vous organisez un événement culturel ou associatif ?',
    },
    ctaBody: {
      ar: 'تواصلوا مع فريق جورنالوڨ للتنسيق حول التغطية الإعلامية أو الشراكات الصحفية.',
      fr: 'Contactez l’équipe Journalog pour toute demande de couverture médiatique ou de partenariat.',
    },
    ctaButton: { ar: 'تواصل معنا', fr: 'Nous contacter' },
  },
  about: {
    title: { ar: 'من نحن', fr: 'À propos de Journalog' },
    whoTitle: { ar: 'تعريف جورنالوڨ', fr: 'Qui sommes-nous' },
    missionTitle: { ar: 'رسالتنا', fr: 'Notre mission' },
    missionBody: {
      ar: 'نقل صورة دقيقة ومتنوّعة عن التظاهرات والندوات الصحفية والأنشطة الثقافية والجمعياتية في مختلف جهات تونس، مع إتاحة فضاء رقمي يحفظ أثر هذه المبادرات.',
      fr: 'Relayer avec rigueur et diversité les manifestations, conférences de presse et initiatives culturelles et associatives dans les différentes régions de Tunisie.',
    },
    visionTitle: { ar: 'رؤيتنا', fr: 'Notre vision' },
    visionBody: {
      ar: 'أن نكون مرجعًا رقميًا واضحًا ومستقلاً لمواكبة الحراك الثقافي والمجتمعي في تونس، وتعزيز حضور المبادرات التي تخدم تطوير الثقافة.',
      fr: 'Construire une plateforme médiatique numérique reconnue et durable pour documenter la vitalité culturelle et citoyenne tunisienne.',
    },
    approachTitle: { ar: 'منهجنا التحريري', fr: 'Notre approche éditoriale' },
    approachBody: {
      ar: 'الالتزام بالوضوح والاحترام المهني في التوثيق والتصوير والتحرير باللغتين العربية والفرنسية، مع إعطاء الأولوية للمحتوى الميداني الموثّق وعدم نشر معلومات غير مؤكدة.',
      fr: 'Documentation claire, écriture sobre et bilingue (arabe et français), mise en valeur de la photographie authentique et vérification des informations publiées.',
    },
    commitmentTitle: {
      ar: 'التزامنا بالأنشطة الثقافية والجمعياتية',
      fr: 'Notre engagement culturel et associatif',
    },
    commitmentBody: {
      ar: 'ينصبّ اهتمام جورنالوڨ على الأحداث التي تساهم في تطوير الثقافة وتدعم ديناميكية النسيج الجمعياتي في تونس، دون أي ادّعاء لجوائز أو إحصائيات أو عضويات غير موثّقة.',
      fr: 'Journalog s’engage auprès des événements qui contribuent au développement de la culture et au rayonnement du tissu associatif tunisien.',
    },
    transparencyNote: {
      ar: 'ملاحظة شفافية: لا تتضمن هذه الصفحة تواريخ تأسيس أو أسماء أعضاء أو جوائز أو إحصائيات مفترضة؛ وتُضاف فقط المعطيات الرسمية التي يؤكدها فريق جورنالوڨ.',
      fr: 'Note de transparence : aucune date de fondation, liste d’équipe, distinction ou statistique n’est inventée ; seules les informations confirmées par Journalog figurent ici.',
    },
  },
  contact: {
    title: { ar: 'اتصل بنا', fr: 'Contact' },
    subtitle: {
      ar: 'لطلبات التغطية الإعلامية، الندوات الصحفية أو الشراكات الثقافية والجمعياتية.',
      fr: 'Pour toute demande de couverture médiatique, conférence de presse ou partenariat culturel et associatif.',
    },
    name: { ar: 'الاسم الكامل', fr: 'Nom complet' },
    email: { ar: 'البريد الإلكتروني', fr: 'Adresse e-mail' },
    organization: { ar: 'الجمعية / المؤسسة (اختياري)', fr: 'Organisation / Association (optionnel)' },
    subject: { ar: 'الموضوع', fr: 'Objet' },
    message: { ar: 'الرسالة وتفاصيل الحدث', fr: 'Message et détails de l’événement' },
    submit: { ar: 'إرسال الرسالة', fr: 'Envoyer le message' },
    sending: { ar: 'جارٍ الإرسال...', fr: 'Envoi en cours...' },
    success: {
      ar: 'تم إرسال رسالتك بنجاح وحفظها لدى فريق جورنالوڨ. شكرًا لتواصلك.',
      fr: 'Votre message a bien été transmis et enregistré. Merci pour votre contact.',
    },
    error: {
      ar: 'يرجى التثبّت من جميع الحقول المطلوبة ثم إعادة المحاولة.',
      fr: 'Veuillez vérifier les champs obligatoires puis réessayer.',
    },
    partnershipsTitle: { ar: 'الشراكات والتغطيات الإعلامية', fr: 'Partenariats et couvertures' },
    partnershipsBody: {
      ar: 'يمكن للجمعيات، دور الثقافة، المهرجانات والمنظمات إرسال بطاقة الحدث، التاريخ، المكان وطبيعة التغطية المطلوبة عبر الاستمارة أو عبر الصفحة الرسمية على فيسبوك.',
      fr: 'Les associations, institutions culturelles et organisateurs peuvent nous communiquer la date, le lieu et le format de couverture souhaité via ce formulaire ou notre page Facebook officielle.',
    },
    socialTitle: { ar: 'الحسابات الرسمية', fr: 'Réseaux officiels' },
    noDirectInfo: {
      ar: 'لا تُعرض أرقام هاتف أو عناوين بريد أو مقرات غير مؤكدة. يمكن للإدارة إضافتها من صفحة الإعدادات عند اعتمادها رسميًا.',
      fr: 'Aucun numéro de téléphone, adresse postale ou e-mail non vérifié n’est affiché. L’équipe peut les renseigner dans les paramètres du site.',
    },
  },
  footer: {
    navigation: { ar: 'الأقسام', fr: 'Navigation' },
    connect: { ar: 'التواصل', fr: 'Suivre Journalog' },
    facebookPage: { ar: 'صفحة فيسبوك الرسمية', fr: 'Page Facebook officielle' },
    rights: {
      ar: 'جميع الحقوق محفوظة — جورنالوڨ | JOURNALOG',
      fr: 'Tous droits réservés — جورنالوڨ | JOURNALOG',
    },
  },
};
