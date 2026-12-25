import type {
  AdPlacementConfig,
  AdminAuthStatus,
  BootstrapPayload,
  ContactSubmission,
  ContentPost,
  PortfolioProject,
  SubmissionStatus,
} from '../../shared/types';

// Admin session Bearer token lives strictly in JS memory (never localStorage/sessionStorage)
let adminToken: string | null = null;

export function setAdminToken(token: string | null): void {
  adminToken = token;
}

export function getAdminToken(): string | null {
  return adminToken;
}

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  requireAuth = false,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (requireAuth && adminToken) {
    headers.set('Authorization', `Bearer ${adminToken}`);
  } else if (!requireAuth && adminToken && url.startsWith('/api/auth/status')) {
    headers.set('Authorization', `Bearer ${adminToken}`);
  }

  const response = await fetch(url, { ...options, headers });
  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const errMsg =
      payload && typeof payload === 'object' && 'error' in payload && typeof (payload as { error: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : `Request failed (${response.status}).`;
    if (response.status === 401 && requireAuth) {
      adminToken = null;
    }
    throw new ApiError(errMsg, response.status);
  }
  return payload as T;
}

// Public endpoints
export const api = {
  bootstrap(): Promise<BootstrapPayload> {
    return requestJson<BootstrapPayload>('/api/bootstrap');
  },

  submitContact(data: {
    name: string;
    email: string;
    service: string;
    budget: string;
    message: string;
    website?: string;
  }): Promise<{ ok: boolean; id: string; message: string }> {
    return requestJson('/api/contact', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Auth endpoints
  authStatus(): Promise<AdminAuthStatus> {
    return requestJson<AdminAuthStatus>('/api/auth/status');
  },

  async setupAdmin(password: string): Promise<AdminAuthStatus> {
    const res = await requestJson<{ token: string; configured: boolean; envControlled: boolean }>(
      '/api/auth/setup',
      { method: 'POST', body: JSON.stringify({ password }) },
    );
    setAdminToken(res.token);
    return { configured: res.configured, envControlled: res.envControlled, authenticated: true };
  },

  async loginAdmin(password: string): Promise<AdminAuthStatus> {
    const res = await requestJson<{ token: string; configured: boolean; envControlled: boolean }>(
      '/api/auth/login',
      { method: 'POST', body: JSON.stringify({ password }) },
    );
    setAdminToken(res.token);
    return { configured: res.configured, envControlled: res.envControlled, authenticated: true };
  },

  async logoutAdmin(): Promise<void> {
    try {
      await requestJson('/api/auth/logout', { method: 'POST' });
    } finally {
      setAdminToken(null);
    }
  },

  // Protected Admin CRUD
  uploadImage(dataUrl: string): Promise<{ url: string }> {
    return requestJson<{ url: string }>(
      '/api/admin/uploads',
      { method: 'POST', body: JSON.stringify({ dataUrl }) },
      true,
    );
  },

  createProject(project: Partial<PortfolioProject>): Promise<PortfolioProject> {
    return requestJson<PortfolioProject>(
      '/api/admin/projects',
      { method: 'POST', body: JSON.stringify(project) },
      true,
    );
  },

  updateProject(id: string, project: Partial<PortfolioProject>): Promise<PortfolioProject> {
    return requestJson<PortfolioProject>(
      `/api/admin/projects/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(project) },
      true,
    );
  },

  deleteProject(id: string): Promise<{ ok: boolean }> {
    return requestJson<{ ok: boolean }>(
      `/api/admin/projects/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true,
    );
  },

  createPost(post: Partial<ContentPost>): Promise<ContentPost> {
    return requestJson<ContentPost>(
      '/api/admin/posts',
      { method: 'POST', body: JSON.stringify(post) },
      true,
    );
  },

  updatePost(id: string, post: Partial<ContentPost>): Promise<ContentPost> {
    return requestJson<ContentPost>(
      `/api/admin/posts/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(post) },
      true,
    );
  },

  deletePost(id: string): Promise<{ ok: boolean }> {
    return requestJson<{ ok: boolean }>(
      `/api/admin/posts/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true,
    );
  },

  updateAdPlacement(
    id: AdPlacementConfig['id'],
    patch: Partial<Pick<AdPlacementConfig, 'enabled' | 'desktopVisible' | 'mobileVisible' | 'providerNote' | 'slotKey'>>,
  ): Promise<AdPlacementConfig> {
    return requestJson<AdPlacementConfig>(
      `/api/admin/ads/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(patch) },
      true,
    );
  },

  getSubmissions(): Promise<ContactSubmission[]> {
    return requestJson<ContactSubmission[]>('/api/admin/submissions', {}, true);
  },

  updateSubmissionStatus(id: string, status: SubmissionStatus): Promise<ContactSubmission> {
    return requestJson<ContactSubmission>(
      `/api/admin/submissions/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      true,
    );
  },

  deleteSubmission(id: string): Promise<{ ok: boolean }> {
    return requestJson<{ ok: boolean }>(
      `/api/admin/submissions/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true,
    );
  },
};

export { ApiError };
