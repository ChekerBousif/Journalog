import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import {
  UPLOADS_DIR,
  hashPassword,
  loadDb,
  makeSlug,
  recordActivity,
  saveDb,
  verifyPassword,
} from './server/db.ts';
import type {
  Article,
  DashboardSummary,
  GalleryPhoto,
  Partner,
  Project,
  ServiceItem,
} from './src/types.ts';

const PORT = Number(process.env.PORT || 3000);
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

// In-memory rate limit map for login/contact endpoints
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= maxRequests) return false;
  bucket.count += 1;
  return true;
}

function safeUrl(value: string | undefined | null, allowEmpty = true): string {
  if (!value) return '';
  const trimmed = value.trim();
  if (!trimmed) return allowEmpty ? '' : '';
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/uploads/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

// Strict server-side HTML sanitizer for rich-text editor output
function sanitizeRichHtml(raw: string): string {
  if (!raw) return '';
  let out = raw;
  // Remove script, style, iframe, object, embed, form, input tags completely
  out = out.replace(/<\s*(script|style|iframe|object|embed|form|input|textarea|button|svg|math)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '');
  out = out.replace(/<\s*(script|style|iframe|object|embed|form|input|textarea|button|svg|math)[^>]*\/?>/gi, '');
  // Strip event handler attributes (on*)
  out = out.replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  // Strip style attributes
  out = out.replace(/\s+style\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  // Strip dangerous URLs from href / src
  out = out.replace(/(href|src)\s*=\s*("([^"]*)"|'([^']*)')/gi, (_m, attr, _quoted, v1, v2) => {
    const url = String(v1 ?? v2 ?? '').trim();
    const checked = safeUrl(url);
    if (!checked) return `${attr}=""`;
    return `${attr}="${checked.replace(/"/g, '&quot;')}"`;
  });
  return out;
}

function signToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ email, role: 'admin', exp: Date.now() + TOKEN_TTL_MS })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): { email: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      email?: string;
      role?: string;
      exp?: number;
    };
    if (parsed.role !== 'admin' || !parsed.email || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return { email: parsed.email };
  } catch {
    return null;
  }
}

interface AuthedRequest extends Request {
  adminEmail?: string;
}

function extractBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = extractBearer(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const verified = verifyToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Invalid or expired session' });
    return;
  }
  req.adminEmail = verified.email;
  next();
}

// Validation schemas
const urlSchema = z.string().max(1500).optional().default('').transform((v) => safeUrl(v));

const mediaItemSchema = z.object({
  url: urlSchema,
  caption_ar: z.string().max(300).optional().default(''),
  caption_fr: z.string().max(300).optional().default(''),
});

const videoEmbedSchema = z.object({
  url: urlSchema,
  title_ar: z.string().max(200).optional().default(''),
  title_fr: z.string().max(200).optional().default(''),
});

const projectInputSchema = z.object({
  title_ar: z.string().trim().min(1).max(240),
  title_fr: z.string().trim().min(1).max(240),
  summary_ar: z.string().max(600).optional().default(''),
  summary_fr: z.string().max(600).optional().default(''),
  description_ar: z.string().max(12000).optional().default(''),
  description_fr: z.string().max(12000).optional().default(''),
  categorySlug: z.string().trim().min(1).max(100),
  eventDate: z.string().max(40).optional().default(''),
  location_ar: z.string().max(200).optional().default(''),
  location_fr: z.string().max(200).optional().default(''),
  partner_ar: z.string().max(200).optional().default(''),
  partner_fr: z.string().max(200).optional().default(''),
  coverImage: urlSchema,
  gallery: z.array(mediaItemSchema).max(40).optional().default([]),
  videos: z.array(videoEmbedSchema).max(12).optional().default([]),
  status: z.enum(['published', 'draft']).default('published'),
  featured: z.boolean().optional().default(false),
  isDemo: z.boolean().optional().default(false),
  relatedArticleIds: z.array(z.string().max(100)).max(20).optional().default([]),
});

const articleInputSchema = z.object({
  title_ar: z.string().trim().min(1).max(260),
  title_fr: z.string().trim().min(1).max(260),
  excerpt_ar: z.string().max(600).optional().default(''),
  excerpt_fr: z.string().max(600).optional().default(''),
  content_ar: z.string().max(60000).optional().default(''),
  content_fr: z.string().max(60000).optional().default(''),
  author: z.string().max(140).optional().default(''),
  categorySlug: z.string().trim().min(1).max(100),
  coverImage: urlSchema,
  gallery: z.array(mediaItemSchema).max(30).optional().default([]),
  publishedAt: z.string().max(40).optional().default(''),
  status: z.enum(['published', 'draft']).default('published'),
  featured: z.boolean().optional().default(false),
  isDemo: z.boolean().optional().default(false),
});

const serviceInputSchema = z.object({
  title_ar: z.string().trim().min(1).max(200),
  title_fr: z.string().trim().min(1).max(200),
  summary_ar: z.string().max(500).optional().default(''),
  summary_fr: z.string().max(500).optional().default(''),
  description_ar: z.string().max(6000).optional().default(''),
  description_fr: z.string().max(6000).optional().default(''),
  image: urlSchema,
  confirmed: z.boolean().optional().default(false),
  order: z.number().int().min(0).max(999).optional().default(10),
});

const galleryInputSchema = z.object({
  url: z.string().trim().min(1).max(1500).transform((v) => safeUrl(v)).refine((v) => v.length > 0, {
    message: 'Valid image URL required',
  }),
  title_ar: z.string().max(200).optional().default(''),
  title_fr: z.string().max(200).optional().default(''),
  caption_ar: z.string().max(400).optional().default(''),
  caption_fr: z.string().max(400).optional().default(''),
  categorySlug: z.string().max(100).optional().default('reportages-photo'),
  projectId: z.string().max(100).nullable().optional().default(null),
});

const partnerInputSchema = z.object({
  name: z.string().trim().min(1).max(160),
  logoUrl: urlSchema,
  websiteUrl: urlSchema,
  description_ar: z.string().max(400).optional().default(''),
  description_fr: z.string().max(400).optional().default(''),
  order: z.number().int().min(0).max(999).optional().default(10),
});

const contactSchema = z.object({
  name: z.string().trim().min(2).max(140),
  email: z.string().trim().email().max(180),
  organization: z.string().trim().max(180).optional().default(''),
  subject: z.string().trim().min(2).max(200),
  message: z.string().trim().min(10).max(5000),
});

const settingsSchema = z.object({
  siteName_ar: z.string().trim().min(1).max(100).optional(),
  siteName_fr: z.string().trim().min(1).max(100).optional(),
  logoUrl: urlSchema.optional(),
  heroHeadline_ar: z.string().max(300).optional(),
  heroHeadline_fr: z.string().max(300).optional(),
  heroSubtitle_ar: z.string().max(600).optional(),
  heroSubtitle_fr: z.string().max(600).optional(),
  heroImage: urlSchema.optional(),
  facebookUrl: urlSchema.optional(),
  instagramUrl: urlSchema.optional(),
  youtubeUrl: urlSchema.optional(),
  email: z.string().max(180).optional(),
  phone: z.string().max(60).optional(),
  address_ar: z.string().max(300).optional(),
  address_fr: z.string().max(300).optional(),
  seoTitle_ar: z.string().max(160).optional(),
  seoTitle_fr: z.string().max(160).optional(),
  seoDescription_ar: z.string().max(320).optional(),
  seoDescription_fr: z.string().max(320).optional(),
  defaultLang: z.enum(['ar', 'fr']).optional(),
  featuredProjectIds: z.array(z.string().max(100)).max(12).optional(),
  featuredArticleIds: z.array(z.string().max(100)).max(12).optional(),
});

// Magic byte check for uploaded images (JPG, PNG, WEBP)
function detectImageFormat(buf: Buffer): { ext: string; mime: string } | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' };
  }
  // WEBP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function startServer(): Promise<void> {
  loadDb();

  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '10mb' }));

  // Basic security headers for public responses
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Serve uploaded images safely with path traversal check
  app.get('/uploads/:filename', (req, res) => {
    const rawName = String(req.params.filename || '');
    if (!/^[a-f0-9-]+\.(jpg|png|webp)$/i.test(rawName)) {
      res.status(404).end();
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, rawName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).end();
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(resolved);
  });

  // Dynamic robots.txt and sitemap.xml
  app.get('/robots.txt', (req, res) => {
    const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${baseUrl}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const db = loadDb();
    const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const staticPaths = ['/', '/a-propos', '/services', '/realisations', '/actualites', '/contact'];
    const urls: Array<{ loc: string; lastmod?: string }> = staticPaths.map((p) => ({
      loc: `${baseUrl}${p}`,
    }));
    for (const p of db.projects) {
      if (p.status === 'published') {
        urls.push({ loc: `${baseUrl}/realisations/${encodeURIComponent(p.slug)}`, lastmod: p.updatedAt.slice(0, 10) });
      }
    }
    for (const a of db.articles) {
      if (a.status === 'published') {
        urls.push({ loc: `${baseUrl}/actualites/${encodeURIComponent(a.slug)}`, lastmod: a.updatedAt.slice(0, 10) });
      }
    }
    const xml =
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      urls
        .map(
          (u) =>
            `  <url><loc>${escapeXml(u.loc)}</loc>${u.lastmod ? `<lastmod>${escapeXml(u.lastmod)}</lastmod>` : ''}</url>`
        )
        .join('\n') +
      `\n</urlset>`;
    res.type('application/xml').send(xml);
  });

  // -------------------------
  // AUTH ROUTES
  // -------------------------
  app.get('/api/auth/status', (req: AuthedRequest, res) => {
    const db = loadDb();
    const envPassword = (process.env.ADMIN_PASSWORD || '').trim();
    const envOverride = envPassword.length > 0;
    const needsSetup = !envOverride && db.adminAuth === null;
    const token = extractBearer(req);
    const verified = token ? verifyToken(token) : null;
    res.json({
      needsSetup,
      envOverride,
      authenticated: Boolean(verified),
      adminEmail: verified ? verified.email : null,
    });
  });

  app.post('/api/auth/setup', async (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`setup:${ip}`, 10, 60_000)) {
      res.status(429).json({ error: 'Too many requests' });
      return;
    }
    const envPassword = (process.env.ADMIN_PASSWORD || '').trim();
    if (envPassword.length > 0) {
      res.status(403).json({ error: 'Admin password is managed by server environment configuration.' });
      return;
    }
    const db = loadDb();
    if (db.adminAuth !== null) {
      res.status(409).json({ error: 'Administrator account is already configured.' });
      return;
    }
    const schema = z.object({
      email: z.string().trim().email().max(180),
      password: z.string().min(8).max(128),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please provide a valid email and a password of at least 8 characters.' });
      return;
    }
    const { hash, salt } = hashPassword(parsed.data.password);
    db.adminAuth = {
      email: parsed.data.email.toLowerCase(),
      passwordHash: hash,
      salt,
      createdAt: new Date().toISOString(),
    };
    recordActivity(db, 'Configuration du compte administrateur', 'settings', db.adminAuth.email);
    await saveDb(db);
    const token = signToken(db.adminAuth.email);
    res.status(201).json({ token, adminEmail: db.adminAuth.email });
  });

  app.post('/api/auth/login', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`login:${ip}`, 15, 60_000)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a minute.' });
      return;
    }
    const schema = z.object({
      email: z.string().trim().max(180).optional().default(''),
      password: z.string().min(1).max(128),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid credentials payload.' });
      return;
    }

    const envPassword = (process.env.ADMIN_PASSWORD || '').trim();
    const envEmail = (process.env.ADMIN_EMAIL || 'admin@journalog.tn').trim().toLowerCase();

    if (envPassword.length > 0) {
      const a = Buffer.from(parsed.data.password);
      const b = Buffer.from(envPassword);
      const match = a.length === b.length && crypto.timingSafeEqual(a, b);
      if (!match) {
        res.status(401).json({ error: 'Invalid password.' });
        return;
      }
      const token = signToken(envEmail);
      res.json({ token, adminEmail: envEmail });
      return;
    }

    const db = loadDb();
    if (!db.adminAuth) {
      res.status(409).json({ error: 'Administrator account not configured yet.' });
      return;
    }
    const emailMatches =
      !parsed.data.email || parsed.data.email.toLowerCase() === db.adminAuth.email.toLowerCase();
    const passwordMatches = verifyPassword(
      parsed.data.password,
      db.adminAuth.passwordHash,
      db.adminAuth.salt
    );
    if (!emailMatches || !passwordMatches) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const token = signToken(db.adminAuth.email);
    res.json({ token, adminEmail: db.adminAuth.email });
  });

  // -------------------------
  // PUBLIC READ ROUTES
  // -------------------------
  app.get('/api/site', (_req, res) => {
    const db = loadDb();
    res.json({
      settings: db.settings,
      categories: db.categories,
      projects: db.projects.filter((p) => p.status === 'published'),
      articles: db.articles.filter((a) => a.status === 'published'),
      services: [...db.services].sort((a, b) => a.order - b.order),
      gallery: db.gallery,
      partners: [...db.partners].sort((a, b) => a.order - b.order),
    });
  });

  app.post('/api/contact', async (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`contact:${ip}`, 10, 60_000)) {
      res.status(429).json({ error: 'Too many submissions. Please try again later.' });
      return;
    }
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all required fields with valid values.' });
      return;
    }
    const db = loadDb();
    const entry = {
      id: crypto.randomUUID(),
      ...parsed.data,
      read: false,
      createdAt: new Date().toISOString(),
    };
    db.messages.unshift(entry);
    recordActivity(db, 'Nouveau message reçu', 'message', entry.subject);
    await saveDb(db);
    res.status(201).json({ ok: true, id: entry.id });
  });

  // -------------------------
  // ADMIN PROTECTED ROUTES
  // -------------------------
  app.get('/api/admin/bootstrap', requireAdmin, (_req, res) => {
    const db = loadDb();
    const summary: DashboardSummary = {
      publishedArticles: db.articles.filter((a) => a.status === 'published').length,
      draftArticles: db.articles.filter((a) => a.status === 'draft').length,
      publishedProjects: db.projects.filter((p) => p.status === 'published').length,
      draftProjects: db.projects.filter((p) => p.status === 'draft').length,
      totalPhotos:
        db.gallery.length +
        db.projects.reduce((acc, p) => acc + p.gallery.length + (p.coverImage ? 1 : 0), 0) +
        db.articles.reduce((acc, a) => acc + a.gallery.length + (a.coverImage ? 1 : 0), 0),
      totalServices: db.services.length,
      totalPartners: db.partners.length,
      unreadMessages: db.messages.filter((m) => !m.read).length,
      recentActivity: db.activity.slice(0, 12),
    };
    res.json({
      summary,
      settings: db.settings,
      categories: db.categories,
      projects: db.projects,
      articles: db.articles,
      services: [...db.services].sort((a, b) => a.order - b.order),
      gallery: db.gallery,
      partners: [...db.partners].sort((a, b) => a.order - b.order),
      messages: db.messages,
    });
  });

  // Image Upload Endpoint (magic byte verified, max 6MB)
  app.post('/api/upload', requireAdmin, async (req, res) => {
    const schema = z.object({
      dataUrl: z.string().min(20).max(9_000_000),
      filename: z.string().max(180).optional().default('image'),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid upload payload.' });
      return;
    }
    const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(parsed.data.dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only JPG, JPEG, PNG, and WEBP images are supported.' });
      return;
    }
    const buf = Buffer.from(match[2], 'base64');
    if (buf.length > 6 * 1024 * 1024) {
      res.status(413).json({ error: 'Image file must be smaller than 6 MB.' });
      return;
    }
    const detected = detectImageFormat(buf);
    if (!detected) {
      res.status(400).json({ error: 'File content does not match a valid JPG, PNG, or WEBP image.' });
      return;
    }
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    const storedName = `${crypto.randomUUID()}.${detected.ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, storedName);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload target path.' });
      return;
    }
    await fs.promises.writeFile(targetPath, buf);
    res.status(201).json({ url: `/uploads/${storedName}`, mime: detected.mime, size: buf.length });
  });

  // Projects CRUD
  app.post('/api/admin/projects', requireAdmin, async (req, res) => {
    const parsed = projectInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid project data.', details: parsed.error.flatten() });
      return;
    }
    const db = loadDb();
    const now = new Date().toISOString();
    const baseSlug = makeSlug(parsed.data.title_fr || parsed.data.title_ar, 'projet');
    const uniqueSlug = db.projects.some((p) => p.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString(36)}`
      : baseSlug;

    const project: Project = {
      id: crypto.randomUUID(),
      slug: uniqueSlug,
      ...parsed.data,
      gallery: parsed.data.gallery.filter((g) => g.url),
      videos: parsed.data.videos.filter((v) => v.url),
      createdAt: now,
      updatedAt: now,
    };
    db.projects.unshift(project);
    recordActivity(db, 'Création d’un projet', 'project', project.title_fr || project.title_ar);
    await saveDb(db);
    res.status(201).json(project);
  });

  app.put('/api/admin/projects/:id', requireAdmin, async (req, res) => {
    const parsed = projectInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid project data.', details: parsed.error.flatten() });
      return;
    }
    const db = loadDb();
    const idx = db.projects.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    const existing = db.projects[idx];
    const updated: Project = {
      ...existing,
      ...parsed.data,
      gallery: parsed.data.gallery.filter((g) => g.url),
      videos: parsed.data.videos.filter((v) => v.url),
      updatedAt: new Date().toISOString(),
    };
    db.projects[idx] = updated;
    recordActivity(db, 'Mise à jour d’un projet', 'project', updated.title_fr || updated.title_ar);
    await saveDb(db);
    res.json(updated);
  });

  app.delete('/api/admin/projects/:id', requireAdmin, async (req, res) => {
    const db = loadDb();
    const target = db.projects.find((p) => p.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    db.projects = db.projects.filter((p) => p.id !== req.params.id);
    db.settings.featuredProjectIds = db.settings.featuredProjectIds.filter((id) => id !== req.params.id);
    recordActivity(db, 'Suppression d’un projet', 'project', target.title_fr || target.title_ar);
    await saveDb(db);
    res.json({ ok: true });
  });

  // Articles CRUD
  app.post('/api/admin/articles', requireAdmin, async (req, res) => {
    const parsed = articleInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid article data.', details: parsed.error.flatten() });
      return;
    }
    const db = loadDb();
    const now = new Date().toISOString();
    const baseSlug = makeSlug(parsed.data.title_fr || parsed.data.title_ar, 'article');
    const uniqueSlug = db.articles.some((a) => a.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString(36)}`
      : baseSlug;

    const article: Article = {
      id: crypto.randomUUID(),
      slug: uniqueSlug,
      ...parsed.data,
      content_ar: sanitizeRichHtml(parsed.data.content_ar),
      content_fr: sanitizeRichHtml(parsed.data.content_fr),
      gallery: parsed.data.gallery.filter((g) => g.url),
      publishedAt: parsed.data.publishedAt || now.slice(0, 10),
      createdAt: now,
      updatedAt: now,
    };
    db.articles.unshift(article);
    recordActivity(db, 'Création d’un article', 'article', article.title_fr || article.title_ar);
    await saveDb(db);
    res.status(201).json(article);
  });

  app.put('/api/admin/articles/:id', requireAdmin, async (req, res) => {
    const parsed = articleInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid article data.', details: parsed.error.flatten() });
      return;
    }
    const db = loadDb();
    const idx = db.articles.findIndex((a) => a.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    const existing = db.articles[idx];
    const updated: Article = {
      ...existing,
      ...parsed.data,
      content_ar: sanitizeRichHtml(parsed.data.content_ar),
      content_fr: sanitizeRichHtml(parsed.data.content_fr),
      gallery: parsed.data.gallery.filter((g) => g.url),
      publishedAt: parsed.data.publishedAt || existing.publishedAt,
      updatedAt: new Date().toISOString(),
    };
    db.articles[idx] = updated;
    recordActivity(db, 'Mise à jour d’un article', 'article', updated.title_fr || updated.title_ar);
    await saveDb(db);
    res.json(updated);
  });

  app.delete('/api/admin/articles/:id', requireAdmin, async (req, res) => {
    const db = loadDb();
    const target = db.articles.find((a) => a.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    db.articles = db.articles.filter((a) => a.id !== req.params.id);
    db.settings.featuredArticleIds = db.settings.featuredArticleIds.filter((id) => id !== req.params.id);
    recordActivity(db, 'Suppression d’un article', 'article', target.title_fr || target.title_ar);
    await saveDb(db);
    res.json({ ok: true });
  });

  // Services CRUD
  app.post('/api/admin/services', requireAdmin, async (req, res) => {
    const parsed = serviceInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid service data.' });
      return;
    }
    const db = loadDb();
    const now = new Date().toISOString();
    const service: ServiceItem = {
      id: crypto.randomUUID(),
      slug: makeSlug(parsed.data.title_fr || parsed.data.title_ar, 'service'),
      ...parsed.data,
      createdAt: now,
      updatedAt: now,
    };
    db.services.push(service);
    recordActivity(db, 'Ajout d’un service', 'service', service.title_fr || service.title_ar);
    await saveDb(db);
    res.status(201).json(service);
  });

  app.put('/api/admin/services/:id', requireAdmin, async (req, res) => {
    const parsed = serviceInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid service data.' });
      return;
    }
    const db = loadDb();
    const idx = db.services.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    const updated: ServiceItem = {
      ...db.services[idx],
      ...parsed.data,
      updatedAt: new Date().toISOString(),
    };
    db.services[idx] = updated;
    recordActivity(db, 'Mise à jour d’un service', 'service', updated.title_fr || updated.title_ar);
    await saveDb(db);
    res.json(updated);
  });

  app.delete('/api/admin/services/:id', requireAdmin, async (req, res) => {
    const db = loadDb();
    const target = db.services.find((s) => s.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    db.services = db.services.filter((s) => s.id !== req.params.id);
    recordActivity(db, 'Suppression d’un service', 'service', target.title_fr || target.title_ar);
    await saveDb(db);
    res.json({ ok: true });
  });

  // Gallery CRUD
  app.post('/api/admin/gallery', requireAdmin, async (req, res) => {
    const parsed = galleryInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid gallery photo payload.' });
      return;
    }
    const db = loadDb();
    const photo: GalleryPhoto = {
      id: crypto.randomUUID(),
      ...parsed.data,
      createdAt: new Date().toISOString(),
    };
    db.gallery.unshift(photo);
    recordActivity(db, 'Ajout d’une photo à la galerie', 'gallery', photo.title_fr || photo.title_ar || 'Photo');
    await saveDb(db);
    res.status(201).json(photo);
  });

  app.delete('/api/admin/gallery/:id', requireAdmin, async (req, res) => {
    const db = loadDb();
    const target = db.gallery.find((g) => g.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Photo not found.' });
      return;
    }
    db.gallery = db.gallery.filter((g) => g.id !== req.params.id);
    recordActivity(db, 'Suppression d’une photo', 'gallery', target.title_fr || target.title_ar || 'Photo');
    await saveDb(db);
    res.json({ ok: true });
  });

  // Partners CRUD
  app.post('/api/admin/partners', requireAdmin, async (req, res) => {
    const parsed = partnerInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid partner payload.' });
      return;
    }
    const db = loadDb();
    const partner: Partner = {
      id: crypto.randomUUID(),
      ...parsed.data,
      createdAt: new Date().toISOString(),
    };
    db.partners.push(partner);
    recordActivity(db, 'Ajout d’un partenaire', 'partner', partner.name);
    await saveDb(db);
    res.status(201).json(partner);
  });

  app.put('/api/admin/partners/:id', requireAdmin, async (req, res) => {
    const parsed = partnerInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid partner payload.' });
      return;
    }
    const db = loadDb();
    const idx = db.partners.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Partner not found.' });
      return;
    }
    db.partners[idx] = { ...db.partners[idx], ...parsed.data };
    recordActivity(db, 'Mise à jour d’un partenaire', 'partner', db.partners[idx].name);
    await saveDb(db);
    res.json(db.partners[idx]);
  });

  app.delete('/api/admin/partners/:id', requireAdmin, async (req, res) => {
    const db = loadDb();
    const target = db.partners.find((p) => p.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Partner not found.' });
      return;
    }
    db.partners = db.partners.filter((p) => p.id !== req.params.id);
    recordActivity(db, 'Suppression d’un partenaire', 'partner', target.name);
    await saveDb(db);
    res.json({ ok: true });
  });

  // Messages inbox
  app.patch('/api/admin/messages/:id/read', requireAdmin, async (req, res) => {
    const db = loadDb();
    const msg = db.messages.find((m) => m.id === req.params.id);
    if (!msg) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    msg.read = true;
    await saveDb(db);
    res.json(msg);
  });

  app.delete('/api/admin/messages/:id', requireAdmin, async (req, res) => {
    const db = loadDb();
    db.messages = db.messages.filter((m) => m.id !== req.params.id);
    await saveDb(db);
    res.json({ ok: true });
  });

  // Website Settings
  app.put('/api/admin/settings', requireAdmin, async (req, res) => {
    const parsed = settingsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid settings data.' });
      return;
    }
    const db = loadDb();
    db.settings = { ...db.settings, ...parsed.data };
    recordActivity(db, 'Mise à jour des paramètres du site', 'settings', 'Paramètres');
    await saveDb(db);
    res.json(db.settings);
  });

  // Vite middleware in development, static dist serving in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`JOURNALOG server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
