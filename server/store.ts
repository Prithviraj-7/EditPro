import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type {
  AdPlacementConfig,
  ContactSubmission,
  ContentPost,
  EditProStoreData,
  PortfolioProject,
} from '../shared/types.ts';
import { DEFAULT_AD_CONFIG, INITIAL_POSTS, INITIAL_PROJECTS } from './seed.ts';

// Vercel serverless deployment mounts project files read-only; use os.tmpdir() there.
const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DATA_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), 'editpro-data')
  : path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'editpro-store.json');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

// Session signing secret: uses env var when configured, otherwise random in-memory secret
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function ensureDirs(): boolean {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    return true;
  } catch {
    return false;
  }
}

function defaultStore(): EditProStoreData {
  return {
    adminHash: null,
    projects: INITIAL_PROJECTS,
    posts: INITIAL_POSTS,
    ads: DEFAULT_AD_CONFIG,
    submissions: [],
  };
}

let cachedStore: EditProStoreData | null = null;

export function loadStore(): EditProStoreData {
  if (cachedStore) {
    return cachedStore;
  }
  ensureDirs();
  if (!fs.existsSync(STORE_PATH)) {
    const initial = defaultStore();
    saveStore(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<EditProStoreData>;
    const existingAds = Array.isArray(parsed.ads) ? parsed.ads : [];
    const existingById = new Map(existingAds.map((slot) => [slot.id, slot]));
    const mergedAds = DEFAULT_AD_CONFIG.map((def) => existingById.get(def.id) ?? def);
    const normalized: EditProStoreData = {
      adminHash: typeof parsed.adminHash === 'string' ? parsed.adminHash : null,
      projects: Array.isArray(parsed.projects) ? parsed.projects : INITIAL_PROJECTS,
      posts: Array.isArray(parsed.posts) ? parsed.posts : INITIAL_POSTS,
      ads: mergedAds,
      submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
    };
    cachedStore = normalized;
    return normalized;
  } catch {
    const fallback = defaultStore();
    saveStore(fallback);
    return fallback;
  }
}

export function saveStore(data: EditProStoreData): void {
  cachedStore = data;
  if (!ensureDirs()) return;
  try {
    const tempPath = `${STORE_PATH}.${crypto.randomBytes(6).toString('hex')}.tmp`;
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tempPath, STORE_PATH);
  } catch {
    // Keep updated data in memory if the runtime filesystem is read-only
  }
}

// --- Password Hashing (scrypt + timingSafeEqual) ---

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function getEnvPasscode(): string | null {
  const raw = process.env.ADMIN_PASSCODE;
  if (typeof raw === 'string' && raw.trim().length > 0) {
    return raw.trim();
  }
  return null;
}

export function verifyAdminCredential(password: string): boolean {
  const envPass = getEnvPasscode();
  if (envPass) {
    const a = Buffer.from(password, 'utf8');
    const b = Buffer.from(envPass, 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
  const store = loadStore();
  if (!store.adminHash) return false;
  return verifyPasswordHash(password, store.adminHash);
}

export function isAuthConfigured(): { configured: boolean; envControlled: boolean } {
  const envPass = getEnvPasscode();
  if (envPass) {
    return { configured: true, envControlled: true };
  }
  const store = loadStore();
  return { configured: Boolean(store.adminHash), envControlled: false };
}

// --- Stateless HMAC Bearer Tokens ---

export function createSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex'),
    }),
    'utf8',
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    if (decoded.role !== 'admin') return false;
    if (typeof decoded.exp !== 'number' || decoded.exp < Date.now()) return false;
    return true;
  } catch {
    return false;
  }
}

// --- In-memory Rate Limiter ---

interface RateEntry {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateEntry>();

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || entry.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

// --- Input Sanitization Helpers ---

export function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

export function cleanStringArray(value: unknown, maxItems = 12, maxItemLen = 60): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => cleanText(item, maxItemLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function safeUrl(value: unknown): string {
  const raw = cleanText(value, 500);
  if (!raw) return '';
  if (raw.startsWith('/src/assets/images/') || raw.startsWith('/api/uploads/')) {
    return raw;
  }
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
  return base || `item-${crypto.randomBytes(3).toString('hex')}`;
}

export function validateImageUpload(dataUrl: string): { buffer: Buffer; ext: string } | null {
  const match = /^data:(image\/(png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl.trim());
  if (!match) return null;
  const mime = match[1];
  const base64Body = match[3];
  if (!mime || !base64Body) return null;
  const buffer = Buffer.from(base64Body, 'base64');
  // Limit upload to 2 MB decoded
  if (buffer.length < 32 || buffer.length > 2 * 1024 * 1024) return null;

  // Verify binary magic bytes
  if (mime === 'image/png') {
    const isPng =
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47;
    return isPng ? { buffer, ext: 'png' } : null;
  }
  if (mime === 'image/jpeg') {
    const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    return isJpeg ? { buffer, ext: 'jpg' } : null;
  }
  if (mime === 'image/webp') {
    const isRiff = buffer.subarray(0, 4).toString('ascii') === 'RIFF';
    const isWebp = buffer.subarray(8, 12).toString('ascii') === 'WEBP';
    return isRiff && isWebp ? { buffer, ext: 'webp' } : null;
  }
  return null;
}

export function saveUploadedImage(buffer: Buffer, ext: string): string {
  ensureDirs();
  const filename = `${crypto.randomUUID()}.${ext}`;
  const resolvedPath = path.resolve(UPLOADS_DIR, filename);
  if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Invalid upload destination path');
  }
  fs.writeFileSync(resolvedPath, buffer);
  return `/api/uploads/${filename}`;
}

export type { AdPlacementConfig, ContactSubmission, ContentPost, PortfolioProject };
