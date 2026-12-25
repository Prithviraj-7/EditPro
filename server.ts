import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import type {
  AdPlacementConfig,
  AdPlacementId,
  ContactSubmission,
  ContentPost,
  PortfolioProject,
  PostKind,
  ProjectCategory,
  ResourceCategory,
  SubmissionStatus,
  VisualVariant,
} from './shared/types.ts';
import {
  UPLOADS_DIR,
  checkRateLimit,
  cleanStringArray,
  cleanText,
  createSessionToken,
  hashPassword,
  isAuthConfigured,
  loadStore,
  safeUrl,
  saveStore,
  saveUploadedImage,
  slugify,
  validateImageUpload,
  verifyAdminCredential,
  verifySessionToken,
} from './server/store.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const PROJECT_CATEGORIES = new Set<ProjectCategory>([
  'video-editing',
  'thumbnails',
  'ugc-ads',
  'social-media',
]);
const VISUAL_VARIANTS = new Set<VisualVariant>([
  'image',
  'timeline',
  'thumbnail-frame',
  'ugc-storyboard',
  'motion-grid',
]);
const POST_KINDS = new Set<PostKind>(['resource', 'blog']);
const RESOURCE_CATEGORIES = new Set<ResourceCategory>([
  'Video Editing Tips',
  'Thumbnail Design Tutorials',
  'Content Creation Guides',
  'Social Media Creative Ideas',
  'Beginner Editing Tutorials',
]);
const AD_IDS = new Set<AdPlacementId>([
  'ad-header-top',
  'ad-home-banner',
  'ad-home-resources-banner',
  'ad-home-bottom',
  'ad-portfolio-top',
  'ad-sidebar',
  'ad-content-middle',
  'ad-about-middle',
  'ad-footer',
  'ad-mobile-banner',
]);
const SUBMISSION_STATUSES = new Set<SubmissionStatus>(['new', 'read', 'replied']);

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0]?.trim() || 'unknown';
  }
  return req.socket.remoteAddress || 'unknown';
}

function getBaseUrl(req: Request): string {
  const envUrl = process.env.APP_URL;
  if (envUrl && /^https?:\/\//i.test(envUrl.trim()) && envUrl.trim() !== 'MY_APP_URL') {
    return envUrl.trim().replace(/\/+$/, '');
  }
  const host = req.get('x-forwarded-host') || req.get('host') || `localhost:${PORT}`;
  const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
  return `${proto}://${host}`.replace(/\/+$/, '');
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  next();
}

function xmlEscape(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '4mb' }));

  // Basic security headers compatible with iframe preview
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // --- SEO Routes: sitemap.xml & robots.txt ---
  app.get('/robots.txt', (req, res) => {
    const base = getBaseUrl(req);
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        `Sitemap: ${base}/sitemap.xml`,
        '',
      ].join('\n'),
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const base = getBaseUrl(req);
    const store = loadStore();
    const today = new Date().toISOString().slice(0, 10);
    const staticPaths = [
      '/',
      '/portfolio/video-editing',
      '/portfolio/thumbnails',
      '/portfolio/ugc-ads',
      '/resources',
      '/blog',
      '/about',
      '/contact',
      '/privacy-policy',
      '/terms',
      '/disclaimer',
    ];
    const blogPaths = store.posts
      .filter((p) => p.kind === 'blog')
      .map((p) => `/blog/${encodeURIComponent(p.slug)}`);
    const urls = [...staticPaths, ...blogPaths].map(
      (p) => `  <url>
    <loc>${xmlEscape(base + p)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${p === '/' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${p === '/' ? '1.0' : '0.8'}</priority>
  </url>`,
    );
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;
    res.type('application/xml').send(xml);
  });

  // --- Public Read API ---
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'EditPro' });
  });

  app.get('/api/bootstrap', (_req, res) => {
    const store = loadStore();
    res.json({
      projects: [...store.projects].sort((a, b) => a.sortOrder - b.sortOrder),
      posts: [...store.posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
      ads: store.ads,
    });
  });

  app.get('/api/projects', (_req, res) => {
    const store = loadStore();
    res.json([...store.projects].sort((a, b) => a.sortOrder - b.sortOrder));
  });

  app.get('/api/posts', (_req, res) => {
    const store = loadStore();
    res.json([...store.posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)));
  });

  app.get('/api/ads', (_req, res) => {
    const store = loadStore();
    res.json(store.ads);
  });

  // Serve uploaded images safely with path confinement
  app.get('/api/uploads/:filename', (req, res) => {
    const rawName = String(req.params.filename || '');
    if (!/^[a-f0-9-]{36}\.(png|jpg|webp)$/i.test(rawName)) {
      res.status(400).json({ error: 'Invalid file name.' });
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, rawName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'Image not found.' });
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(resolved);
  });

  // --- Public Contact Submission API ---
  app.post('/api/contact', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`contact:${ip}`, 6, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many messages sent recently. Please try again in a few minutes.' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    // Honeypot trap
    if (cleanText(body.website, 100).length > 0) {
      res.status(200).json({ ok: true, id: 'accepted' });
      return;
    }

    const name = cleanText(body.name, 100);
    const email = cleanText(body.email, 160).toLowerCase();
    const service = cleanText(body.service, 80) || 'General Inquiry';
    const budget = cleanText(body.budget, 60) || 'Not specified';
    const message = cleanText(body.message, 2500);

    if (name.length < 2) {
      res.status(400).json({ error: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (message.length < 10) {
      res.status(400).json({ error: 'Please share a short project brief (at least 10 characters).' });
      return;
    }

    const store = loadStore();
    const entry: ContactSubmission = {
      id: `sub-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      service,
      budget,
      message,
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    store.submissions.unshift(entry);
    if (store.submissions.length > 500) {
      store.submissions = store.submissions.slice(0, 500);
    }
    saveStore(store);

    res.status(201).json({
      ok: true,
      id: entry.id,
      message: 'Thanks for reaching out. Your inquiry has been received.',
    });
  });

  // --- Admin Auth API ---
  app.get('/api/auth/status', (req, res) => {
    const authState = isAuthConfigured();
    const header = req.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : null;
    const authenticated = verifySessionToken(token);
    res.json({
      configured: authState.configured,
      envControlled: authState.envControlled,
      authenticated,
    });
  });

  // One-time bootstrap admin claim when ADMIN_PASSCODE env var is unset and no hash exists yet
  app.post('/api/auth/setup', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`auth:${ip}`, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many attempts. Please wait before trying again.' });
      return;
    }
    const authState = isAuthConfigured();
    if (authState.configured) {
      res.status(409).json({ error: 'Admin password is already configured.' });
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Choose an admin password between 8 and 128 characters.' });
      return;
    }
    const store = loadStore();
    store.adminHash = hashPassword(password);
    saveStore(store);
    const token = createSessionToken();
    res.status(201).json({ token, configured: true, envControlled: false });
  });

  app.post('/api/auth/login', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`auth:${ip}`, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many sign-in attempts. Please wait before retrying.' });
      return;
    }
    const authState = isAuthConfigured();
    if (!authState.configured) {
      res.status(400).json({ error: 'Admin password has not been set up yet.' });
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password : '';
    if (!password || !verifyAdminCredential(password)) {
      res.status(401).json({ error: 'Incorrect admin password.' });
      return;
    }
    const token = createSessionToken();
    res.json({ token, configured: true, envControlled: authState.envControlled });
  });

  app.post('/api/auth/logout', (_req, res) => {
    res.json({ ok: true });
  });

  // --- Protected Admin API ---
  app.post('/api/admin/uploads', requireAdmin, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : '';
    const validated = validateImageUpload(dataUrl);
    if (!validated) {
      res.status(400).json({ error: 'Invalid image file. Upload a PNG, JPEG, or WebP under 2 MB.' });
      return;
    }
    try {
      const url = saveUploadedImage(validated.buffer, validated.ext);
      res.status(201).json({ url });
    } catch {
      res.status(500).json({ error: 'Failed to store uploaded image.' });
    }
  });

  // Admin: Portfolio Projects CRUD
  app.post('/api/admin/projects', requireAdmin, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const title = cleanText(body.title, 120);
    const category = cleanText(body.category, 30) as ProjectCategory;
    if (title.length < 2 || !PROJECT_CATEGORIES.has(category)) {
      res.status(400).json({ error: 'Provide a valid project title and category.' });
      return;
    }
    const rawVariant = cleanText(body.visualVariant, 30) as VisualVariant;
    const store = loadStore();
    const project: PortfolioProject = {
      id: `proj-${crypto.randomUUID().slice(0, 8)}`,
      slug: slugify(cleanText(body.slug, 100) || title),
      title,
      category,
      shortDescription: cleanText(body.shortDescription, 320),
      challenge: cleanText(body.challenge, 1200),
      approach: cleanText(body.approach, 1200),
      outcome: cleanText(body.outcome, 1200),
      clientLabel: cleanText(body.clientLabel, 100) || 'Independent Client',
      year: cleanText(body.year, 12) || String(new Date().getFullYear()),
      durationOrFormat: cleanText(body.durationOrFormat, 80) || 'Custom Deliverable',
      deliverables: cleanStringArray(body.deliverables, 10, 80),
      tools: cleanStringArray(body.tools, 10, 40),
      imageUrl: safeUrl(body.imageUrl),
      visualVariant: VISUAL_VARIANTS.has(rawVariant) ? rawVariant : 'image',
      externalUrl: safeUrl(body.externalUrl),
      featured: Boolean(body.featured),
      publishedAt: cleanText(body.publishedAt, 20) || new Date().toISOString().slice(0, 10),
      sortOrder: typeof body.sortOrder === 'number' && Number.isFinite(body.sortOrder)
        ? Math.max(0, Math.min(9999, Math.round(body.sortOrder)))
        : store.projects.length + 1,
    };
    store.projects.unshift(project);
    saveStore(store);
    res.status(201).json(project);
  });

  app.put('/api/admin/projects/:id', requireAdmin, (req, res) => {
    const id = cleanText(req.params.id, 60);
    const store = loadStore();
    const idx = store.projects.findIndex((p) => p.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    const existing = store.projects[idx]!;
    const body = (req.body ?? {}) as Record<string, unknown>;
    const title = cleanText(body.title, 120) || existing.title;
    const rawCat = cleanText(body.category, 30) as ProjectCategory;
    const category = PROJECT_CATEGORIES.has(rawCat) ? rawCat : existing.category;
    const rawVariant = cleanText(body.visualVariant, 30) as VisualVariant;

    const updated: PortfolioProject = {
      ...existing,
      title,
      slug: slugify(cleanText(body.slug, 100) || existing.slug || title),
      category,
      shortDescription: body.shortDescription !== undefined ? cleanText(body.shortDescription, 320) : existing.shortDescription,
      challenge: body.challenge !== undefined ? cleanText(body.challenge, 1200) : existing.challenge,
      approach: body.approach !== undefined ? cleanText(body.approach, 1200) : existing.approach,
      outcome: body.outcome !== undefined ? cleanText(body.outcome, 1200) : existing.outcome,
      clientLabel: body.clientLabel !== undefined ? cleanText(body.clientLabel, 100) : existing.clientLabel,
      year: body.year !== undefined ? cleanText(body.year, 12) : existing.year,
      durationOrFormat: body.durationOrFormat !== undefined ? cleanText(body.durationOrFormat, 80) : existing.durationOrFormat,
      deliverables: body.deliverables !== undefined ? cleanStringArray(body.deliverables, 10, 80) : existing.deliverables,
      tools: body.tools !== undefined ? cleanStringArray(body.tools, 10, 40) : existing.tools,
      imageUrl: body.imageUrl !== undefined ? safeUrl(body.imageUrl) : existing.imageUrl,
      visualVariant: VISUAL_VARIANTS.has(rawVariant) ? rawVariant : existing.visualVariant,
      externalUrl: body.externalUrl !== undefined ? safeUrl(body.externalUrl) : existing.externalUrl,
      featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
      publishedAt: body.publishedAt !== undefined ? cleanText(body.publishedAt, 20) || existing.publishedAt : existing.publishedAt,
      sortOrder: typeof body.sortOrder === 'number' && Number.isFinite(body.sortOrder)
        ? Math.max(0, Math.min(9999, Math.round(body.sortOrder)))
        : existing.sortOrder,
    };
    store.projects[idx] = updated;
    saveStore(store);
    res.json(updated);
  });

  app.delete('/api/admin/projects/:id', requireAdmin, (req, res) => {
    const id = cleanText(req.params.id, 60);
    const store = loadStore();
    const next = store.projects.filter((p) => p.id !== id);
    if (next.length === store.projects.length) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    store.projects = next;
    saveStore(store);
    res.json({ ok: true });
  });

  // Admin: Posts (Resources & Blog) CRUD
  app.post('/api/admin/posts', requireAdmin, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const title = cleanText(body.title, 140);
    const rawKind = cleanText(body.kind, 20) as PostKind;
    const rawCat = cleanText(body.category, 60) as ResourceCategory;
    if (title.length < 2 || !POST_KINDS.has(rawKind)) {
      res.status(400).json({ error: 'Provide a valid title and post type.' });
      return;
    }
    const rawVariant = cleanText(body.visualVariant, 30) as VisualVariant;
    const store = loadStore();
    const paragraphs = Array.isArray(body.body)
      ? body.body.map((p) => cleanText(p, 2000)).filter(Boolean).slice(0, 30)
      : cleanText(body.body, 12000)
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean)
          .slice(0, 30);

    const post: ContentPost = {
      id: `post-${crypto.randomUUID().slice(0, 8)}`,
      slug: slugify(cleanText(body.slug, 100) || title),
      kind: rawKind,
      category: RESOURCE_CATEGORIES.has(rawCat) ? rawCat : 'Video Editing Tips',
      title,
      summary: cleanText(body.summary, 360),
      body: paragraphs.length > 0 ? paragraphs : ['Draft content ready for expansion.'],
      readTime: cleanText(body.readTime, 30) || '4 min read',
      imageUrl: safeUrl(body.imageUrl),
      visualVariant: VISUAL_VARIANTS.has(rawVariant) ? rawVariant : 'timeline',
      featured: Boolean(body.featured),
      publishedAt: cleanText(body.publishedAt, 20) || new Date().toISOString().slice(0, 10),
    };
    store.posts.unshift(post);
    saveStore(store);
    res.status(201).json(post);
  });

  app.put('/api/admin/posts/:id', requireAdmin, (req, res) => {
    const id = cleanText(req.params.id, 60);
    const store = loadStore();
    const idx = store.posts.findIndex((p) => p.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Post not found.' });
      return;
    }
    const existing = store.posts[idx]!;
    const body = (req.body ?? {}) as Record<string, unknown>;
    const rawKind = cleanText(body.kind, 20) as PostKind;
    const rawCat = cleanText(body.category, 60) as ResourceCategory;
    const rawVariant = cleanText(body.visualVariant, 30) as VisualVariant;

    let paragraphs = existing.body;
    if (body.body !== undefined) {
      paragraphs = Array.isArray(body.body)
        ? body.body.map((p) => cleanText(p, 2000)).filter(Boolean).slice(0, 30)
        : cleanText(body.body, 12000)
            .split(/\n{2,}/)
            .map((p) => p.trim())
            .filter(Boolean)
            .slice(0, 30);
    }

    const updated: ContentPost = {
      ...existing,
      title: cleanText(body.title, 140) || existing.title,
      slug: slugify(cleanText(body.slug, 100) || existing.slug),
      kind: POST_KINDS.has(rawKind) ? rawKind : existing.kind,
      category: RESOURCE_CATEGORIES.has(rawCat) ? rawCat : existing.category,
      summary: body.summary !== undefined ? cleanText(body.summary, 360) : existing.summary,
      body: paragraphs.length > 0 ? paragraphs : existing.body,
      readTime: body.readTime !== undefined ? cleanText(body.readTime, 30) || existing.readTime : existing.readTime,
      imageUrl: body.imageUrl !== undefined ? safeUrl(body.imageUrl) : existing.imageUrl,
      visualVariant: VISUAL_VARIANTS.has(rawVariant) ? rawVariant : existing.visualVariant,
      featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
      publishedAt: body.publishedAt !== undefined ? cleanText(body.publishedAt, 20) || existing.publishedAt : existing.publishedAt,
    };
    store.posts[idx] = updated;
    saveStore(store);
    res.json(updated);
  });

  app.delete('/api/admin/posts/:id', requireAdmin, (req, res) => {
    const id = cleanText(req.params.id, 60);
    const store = loadStore();
    const next = store.posts.filter((p) => p.id !== id);
    if (next.length === store.posts.length) {
      res.status(404).json({ error: 'Post not found.' });
      return;
    }
    store.posts = next;
    saveStore(store);
    res.json({ ok: true });
  });

  // Admin: Advertisement Placements
  app.put('/api/admin/ads/:id', requireAdmin, (req, res) => {
    const id = cleanText(req.params.id, 40) as AdPlacementId;
    if (!AD_IDS.has(id)) {
      res.status(400).json({ error: 'Unknown ad placement ID.' });
      return;
    }
    const store = loadStore();
    const idx = store.ads.findIndex((a) => a.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Ad placement not found.' });
      return;
    }
    const existing = store.ads[idx]!;
    const body = (req.body ?? {}) as Record<string, unknown>;
    const updated: AdPlacementConfig = {
      ...existing,
      enabled: body.enabled !== undefined ? Boolean(body.enabled) : existing.enabled,
      desktopVisible: body.desktopVisible !== undefined ? Boolean(body.desktopVisible) : existing.desktopVisible,
      mobileVisible: body.mobileVisible !== undefined ? Boolean(body.mobileVisible) : existing.mobileVisible,
      providerNote: body.providerNote !== undefined ? cleanText(body.providerNote, 240) : existing.providerNote,
      slotKey: body.slotKey !== undefined ? cleanText(body.slotKey, 64) : existing.slotKey,
    };
    store.ads[idx] = updated;
    saveStore(store);
    res.json(updated);
  });

  // Admin: Contact Submissions Inbox
  app.get('/api/admin/submissions', requireAdmin, (_req, res) => {
    const store = loadStore();
    res.json(store.submissions);
  });

  app.patch('/api/admin/submissions/:id', requireAdmin, (req, res) => {
    const id = cleanText(req.params.id, 60);
    const body = (req.body ?? {}) as Record<string, unknown>;
    const status = cleanText(body.status, 20) as SubmissionStatus;
    if (!SUBMISSION_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid status value.' });
      return;
    }
    const store = loadStore();
    const idx = store.submissions.findIndex((s) => s.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Submission not found.' });
      return;
    }
    store.submissions[idx] = { ...store.submissions[idx]!, status };
    saveStore(store);
    res.json(store.submissions[idx]);
  });

  app.delete('/api/admin/submissions/:id', requireAdmin, (req, res) => {
    const id = cleanText(req.params.id, 60);
    const store = loadStore();
    const next = store.submissions.filter((s) => s.id !== id);
    if (next.length === store.submissions.length) {
      res.status(404).json({ error: 'Submission not found.' });
      return;
    }
    store.submissions = next;
    saveStore(store);
    res.json({ ok: true });
  });

  // --- Frontend Vite Middleware (Dev) or Static Dist (Prod) ---
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EditPro server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start EditPro server:', err);
  process.exit(1);
});
