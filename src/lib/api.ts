import type {
  Article,
  AuthStatus,
  DashboardSummary,
  GalleryPhoto,
  Partner,
  Project,
  PublicSitePayload,
  ServiceItem,
  SiteSettings,
} from '../types';

// Keep admin session token strictly in memory (never localStorage or sessionStorage)
let inMemoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (inMemoryToken) {
    headers.Authorization = `Bearer ${inMemoryToken}`;
  }
  const res = await fetch(path, { ...options, headers });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errBody = (await res.json()) as { error?: string };
      if (errBody?.error) message = errBody.error;
    } catch {
      // ignore json parse errors
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export const api = {
  getSite: () => apiRequest<PublicSitePayload>('/api/site'),
  submitContact: (body: {
    name: string;
    email: string;
    organization: string;
    subject: string;
    message: string;
  }) => apiRequest<{ ok: boolean; id: string }>('/api/contact', { method: 'POST', body: JSON.stringify(body) }),

  authStatus: () => apiRequest<AuthStatus>('/api/auth/status'),
  authSetup: (body: { email: string; password: string }) =>
    apiRequest<{ token: string; adminEmail: string }>('/api/auth/setup', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  authLogin: (body: { email: string; password: string }) =>
    apiRequest<{ token: string; adminEmail: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  adminBootstrap: () =>
    apiRequest<PublicSitePayload & { summary: DashboardSummary; messages: import('../types').ContactMessage[] }>(
      '/api/admin/bootstrap'
    ),
  uploadImage: (dataUrl: string, filename: string) =>
    apiRequest<{ url: string; mime: string; size: number }>('/api/upload', {
      method: 'POST',
      body: JSON.stringify({ dataUrl, filename }),
    }),

  createProject: (body: Omit<Project, 'id' | 'slug' | 'createdAt' | 'updatedAt'>) =>
    apiRequest<Project>('/api/admin/projects', { method: 'POST', body: JSON.stringify(body) }),
  updateProject: (id: string, body: Omit<Project, 'id' | 'slug' | 'createdAt' | 'updatedAt'>) =>
    apiRequest<Project>(`/api/admin/projects/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  deleteProject: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/admin/projects/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  createArticle: (body: Omit<Article, 'id' | 'slug' | 'createdAt' | 'updatedAt'>) =>
    apiRequest<Article>('/api/admin/articles', { method: 'POST', body: JSON.stringify(body) }),
  updateArticle: (id: string, body: Omit<Article, 'id' | 'slug' | 'createdAt' | 'updatedAt'>) =>
    apiRequest<Article>(`/api/admin/articles/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  deleteArticle: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/admin/articles/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  createService: (body: Omit<ServiceItem, 'id' | 'slug' | 'createdAt' | 'updatedAt'>) =>
    apiRequest<ServiceItem>('/api/admin/services', { method: 'POST', body: JSON.stringify(body) }),
  updateService: (id: string, body: Omit<ServiceItem, 'id' | 'slug' | 'createdAt' | 'updatedAt'>) =>
    apiRequest<ServiceItem>(`/api/admin/services/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  deleteService: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/admin/services/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  addGalleryPhoto: (body: Omit<GalleryPhoto, 'id' | 'createdAt'>) =>
    apiRequest<GalleryPhoto>('/api/admin/gallery', { method: 'POST', body: JSON.stringify(body) }),
  deleteGalleryPhoto: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/admin/gallery/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  createPartner: (body: Omit<Partner, 'id' | 'createdAt'>) =>
    apiRequest<Partner>('/api/admin/partners', { method: 'POST', body: JSON.stringify(body) }),
  updatePartner: (id: string, body: Omit<Partner, 'id' | 'createdAt'>) =>
    apiRequest<Partner>(`/api/admin/partners/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  deletePartner: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/admin/partners/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  markMessageRead: (id: string) =>
    apiRequest<import('../types').ContactMessage>(`/api/admin/messages/${encodeURIComponent(id)}/read`, {
      method: 'PATCH',
    }),
  deleteMessage: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/admin/messages/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  updateSettings: (body: Partial<SiteSettings>) =>
    apiRequest<SiteSettings>('/api/admin/settings', { method: 'PUT', body: JSON.stringify(body) }),
};
