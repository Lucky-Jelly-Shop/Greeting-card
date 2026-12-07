import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { nanoid, customAlphabet } from 'nanoid';

const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const randomCode = customAlphabet(CODE_ALPHABET, 6);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '../..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const CARDS_DIR = path.join(DATA_DIR, 'cards');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

const EXT_MAP = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

export async function ensureDataDirs() {
  await fs.mkdir(CARDS_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

export async function saveDataUrlImage(dataUrl, prefix = 'img') {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    return dataUrl;
  }
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return dataUrl;

  const [, mime, b64] = match;
  const ext = EXT_MAP[mime.toLowerCase()] || 'png';
  await ensureDataDirs();
  const filename = `${prefix}-${nanoid(10)}.${ext}`;
  const filePath = path.join(UPLOADS_DIR, filename);
  await fs.writeFile(filePath, Buffer.from(b64, 'base64'));
  return `/uploads/${filename}`;
}

export async function saveBufferImage(buffer, ext = 'png', prefix = 'ai') {
  await ensureDataDirs();
  const filename = `${prefix}-${nanoid(10)}.${ext}`;
  const filePath = path.join(UPLOADS_DIR, filename);
  await fs.writeFile(filePath, buffer);
  return `/uploads/${filename}`;
}

function sanitizeId(raw) {
  return String(raw || '').replace(/[^a-zA-Z0-9_-]/g, '');
}

async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function generateUniqueCardCode() {
  for (let i = 0; i < 50; i += 1) {
    const candidate = randomCode();
    if (!/[A-Z]/.test(candidate) || !/[2-9]/.test(candidate)) {
      continue;
    }
    const exists = await fileExists(path.join(CARDS_DIR, `${candidate}.json`));
    if (!exists) {
      return candidate;
    }
  }
  return nanoid(8).toUpperCase();
}

export async function saveCard(payload) {
  await ensureDataDirs();
  const id = await generateUniqueCardCode();
  const card = structuredClone(payload);

  if (card.image && card.image.startsWith('data:image/')) {
    card.image = await saveDataUrlImage(card.image, 'cover');
  }
  if (card.keepsakes?.memoryPhoto && card.keepsakes.memoryPhoto.startsWith('data:image/')) {
    card.keepsakes.memoryPhoto = await saveDataUrlImage(card.keepsakes.memoryPhoto, 'memory');
  }

  const record = {
    id,
    code: id,
    createdAt: new Date().toISOString(),
    ...card,
  };

  await fs.writeFile(path.join(CARDS_DIR, `${id}.json`), JSON.stringify(record, null, 2), 'utf8');
  return record;
}

export async function getCard(rawId) {
  const id = sanitizeId(rawId);
  if (!id) return null;
  const candidates = [id];
  const upper = id.toUpperCase();
  if (upper !== id) {
    candidates.push(upper);
  }
  for (const candidate of candidates) {
    const filePath = path.join(CARDS_DIR, `${candidate}.json`);
    try {
      const raw = await fs.readFile(filePath, 'utf8');
      return JSON.parse(raw);
    } catch {
      // Try next candidate
    }
  }
  return null;
}

export { DATA_DIR, UPLOADS_DIR };
