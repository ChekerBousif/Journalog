import DOMPurify from 'dompurify';
import type { Language } from '../types';

export function sanitizeHtml(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: [
      'h2',
      'h3',
      'h4',
      'p',
      'br',
      'strong',
      'em',
      'u',
      's',
      'a',
      'ul',
      'ol',
      'li',
      'blockquote',
      'img',
      'figure',
      'figcaption',
      'hr',
    ],
    ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'target', 'rel'],
    ALLOW_DATA_ATTR: false,
  });
}

export function isValidDisplayUrl(raw: string): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/uploads/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getVideoEmbedUrl(raw: string): { type: 'iframe' | 'link'; src: string } | null {
  if (!isValidDisplayUrl(raw)) return null;
  try {
    const url = new URL(raw);
    const host = url.hostname.toLowerCase();
    // YouTube
    if (host.includes('youtube.com')) {
      const id = url.searchParams.get('v');
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return { type: 'iframe', src: `https://www.youtube.com/embed/${id}` };
      }
      const pathMatch = /\/(embed|shorts)\/([a-zA-Z0-9_-]{6,20})/.exec(url.pathname);
      if (pathMatch) {
        return { type: 'iframe', src: `https://www.youtube.com/embed/${pathMatch[2]}` };
      }
    }
    if (host === 'youtu.be') {
      const id = url.pathname.replace(/^\//, '').split('/')[0];
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return { type: 'iframe', src: `https://www.youtube.com/embed/${id}` };
      }
    }
    // Vimeo
    if (host.includes('vimeo.com')) {
      const match = /\/(\d{6,14})/.exec(url.pathname);
      if (match) {
        return { type: 'iframe', src: `https://player.vimeo.com/video/${match[1]}` };
      }
    }
    // Facebook video link fallback
    if (host.includes('facebook.com')) {
      return {
        type: 'iframe',
        src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url.toString())}&show_text=false`,
      };
    }
    return { type: 'link', src: url.toString() };
  } catch {
    return null;
  }
}

export function formatDate(dateStr: string, lang: Language): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-TN' : 'fr-TN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(d);
}

/**
 * Resize and optimize an uploaded image client-side before sending to /api/upload
 * Preserves sharp visual quality while keeping payloads fast and light for mobile visitors.
 */
export function optimizeImageFile(file: File, maxDimension = 1800, quality = 0.86): Promise<string> {
  return new Promise((resolve, reject) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type.toLowerCase())) {
      reject(new Error('Format non supporté. Utilisez JPG, JPEG, PNG ou WEBP.'));
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      reject(new Error('Fichier trop volumineux (max 15 Mo avant optimisation).'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Impossible de lire le fichier.'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const { width, height } = img;
        if (width <= maxDimension && height <= maxDimension && file.size < 1.2 * 1024 * 1024) {
          resolve(dataUrl);
          return;
        }
        const scale = Math.min(1, maxDimension / Math.max(width, height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(width * scale));
        canvas.height = Math.max(1, Math.round(height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const targetMime = file.type === 'image/png' ? 'image/png' : 'image/webp';
        try {
          const out = canvas.toDataURL(targetMime, targetMime === 'image/png' ? undefined : quality);
          resolve(out);
        } catch {
          resolve(dataUrl);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
