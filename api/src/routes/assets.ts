/**
 * Assets Routes
 * Streams asset files from R2 with proper content types.
 */
import { Hono } from 'hono';
import type { Context } from 'hono';
import type { Bindings, Variables } from '../index';

export const assetsRoutes = new Hono<{ Bindings: Bindings; Variables: Variables }>();

/** MIME type mappings for common file extensions */
const MIME_TYPES: Record<string, string> = {
  // Audio
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.flac': 'audio/flac',
  '.aac': 'audio/aac',
  
  // Images
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  
  // Video
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.avi': 'video/x-msvideo',
  
  // Documents
  '.pdf': 'application/pdf',
  '.json': 'application/json',
  '.xml': 'application/xml',
  
  // Text
  '.txt': 'text/plain',
  '.md': 'text/markdown',
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
};

const MEDIA_SNIFF_EXTENSIONS = new Set(['.mp3', '.m4a', '.aac', '.mp4', '.mov']);

type AssetContext = Context<{ Bindings: Bindings; Variables: Variables }>;

type ResolvedByteRange = {
  start: number;
  end: number;
  length: number;
};

/**
 * Gets the MIME type for a file based on its extension.
 */
function getMimeType(path: string): string {
  const ext = path.toLowerCase().match(/\.[^.]+$/)?.[0] ?? '';
  return MIME_TYPES[ext] ?? 'application/octet-stream';
}

export function sniffMediaMimeType(path: string, bytes: Uint8Array, fallback = getMimeType(path)): string {
  const ext = path.toLowerCase().match(/\.[^.]+$/)?.[0] ?? '';
  const isAudioPath = path.toLowerCase().includes('/audio/');
  const isVideoPath = path.toLowerCase().includes('/video/');

  if (bytes.length >= 3 && bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) {
    return 'audio/mpeg';
  }

  if (bytes.length >= 2 && bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0) {
    return 'audio/mpeg';
  }

  if (
    bytes.length >= 12 &&
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    if (isAudioPath || ext === '.m4a' || ext === '.aac' || ext === '.mp3') {
      return 'audio/mp4';
    }
    if (isVideoPath || ext === '.mp4' || ext === '.mov') {
      return 'video/mp4';
    }
  }

  return fallback;
}

async function resolveContentType(bucket: R2Bucket, objectKey: string, assetPath: string): Promise<string> {
  const fallback = getMimeType(assetPath);
  const ext = assetPath.toLowerCase().match(/\.[^.]+$/)?.[0] ?? '';

  if (!MEDIA_SNIFF_EXTENSIONS.has(ext)) {
    return fallback;
  }

  try {
    const sample = await bucket.get(objectKey, { range: { offset: 0, length: 16 } });
    if (!sample) return fallback;
    const bytes = new Uint8Array(await sample.arrayBuffer());
    return sniffMediaMimeType(assetPath, bytes, fallback);
  } catch (err) {
    console.error('MIME sniff error:', err);
    return fallback;
  }
}

/**
 * Checks if user has access grant for the given personId.
 */
async function hasGrant(db: D1Database, email: string, personId: string): Promise<boolean> {
  const result = await db.prepare(
    'SELECT 1 FROM access_grants WHERE email = ? AND person_id = ? LIMIT 1'
  ).bind(email, personId).first();
  
  return result !== null;
}

function parseByteRange(rangeHeader: string | undefined, size: number): ResolvedByteRange | null | 'invalid' {
  if (!rangeHeader) return null;

  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
  if (!match) return 'invalid';

  const [, startPart, endPart] = match;
  if (startPart === '' && endPart === '') return 'invalid';
  if (size <= 0) return 'invalid';

  if (startPart === '') {
    const suffixLength = Number(endPart);
    if (!Number.isSafeInteger(suffixLength) || suffixLength <= 0) {
      return 'invalid';
    }

    const start = Math.max(size - suffixLength, 0);
    const end = size - 1;
    return { start, end, length: end - start + 1 };
  }

  const start = Number(startPart);
  if (!Number.isSafeInteger(start) || start < 0 || start >= size) {
    return 'invalid';
  }

  const requestedEnd = endPart === '' ? size - 1 : Number(endPart);
  if (!Number.isSafeInteger(requestedEnd) || requestedEnd < start) {
    return 'invalid';
  }

  const end = Math.min(requestedEnd, size - 1);
  return { start, end, length: end - start + 1 };
}

function rangeNotSatisfiable(size: number): Response {
  return new Response(null, {
    status: 416,
    headers: {
      'Accept-Ranges': 'bytes',
      'Content-Range': `bytes */${size}`,
      'Content-Length': '0',
    },
  });
}

/**
 * GET|HEAD /api/assets/:personId/*
 * Streams the requested asset file from R2.
 */
async function handleAssetRequest(c: AssetContext): Promise<Response> {
  const personId = c.req.param('personId');
  if (!personId) {
    return c.json({ error: 'Missing person id' }, 400);
  }

  let assetPath: string;
  try {
    assetPath = decodeURIComponent(c.req.path.replace(`/api/assets/${personId}/`, ''));
  } catch {
    return c.json({ error: 'Invalid asset path encoding' }, 400);
  }
  const email = c.get('email');
  if (!email) {
    return c.json({ error: 'Missing authenticated user' }, 401);
  }

  // Validate path - prevent directory traversal
  if (assetPath.includes('..') || assetPath.startsWith('/')) {
    return c.json({ error: 'Invalid asset path' }, 400);
  }

  // Check access grant
  try {
    const granted = await hasGrant(c.env.DB, email, personId);
    if (!granted) {
      return c.json({ error: 'Access denied' }, 403);
    }
  } catch (err) {
    console.error('Grant check error:', err);
    return c.json({ error: 'Failed to verify access' }, 500);
  }

  // Fetch asset from R2
  const objectKey = `${personId}/${assetPath}`;
  try {
    const head = await c.env.PACKS.head(objectKey);
    if (!head) {
      return c.json({ error: 'Asset not found' }, 404);
    }

    const totalSize = head.size;
    const parsedRange = parseByteRange(c.req.header('Range'), totalSize);
    if (parsedRange === 'invalid') {
      return rangeNotSatisfiable(totalSize);
    }

    const contentType = await resolveContentType(c.env.PACKS, objectKey, assetPath);
    const headers = new Headers({
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=3600',
      'Accept-Ranges': 'bytes',
    });

    if (parsedRange) {
      headers.set('Content-Range', `bytes ${parsedRange.start}-${parsedRange.end}/${totalSize}`);
      headers.set('Content-Length', parsedRange.length.toString());

      if (c.req.method === 'HEAD') {
        return new Response(null, { status: 206, headers });
      }

      const object = await c.env.PACKS.get(objectKey, {
        range: { offset: parsedRange.start, length: parsedRange.length },
      });
      if (!object) {
        return c.json({ error: 'Asset not found' }, 404);
      }

      return new Response(object.body, { status: 206, headers });
    }

    headers.set('Content-Length', totalSize.toString());

    if (c.req.method === 'HEAD') {
      return new Response(null, { status: 200, headers });
    }

    const object = await c.env.PACKS.get(objectKey);

    if (!object) {
      return c.json({ error: 'Asset not found' }, 404);
    }

    return new Response(object.body, { status: 200, headers });
  } catch (err) {
    console.error('R2 fetch error:', err);
    return c.json({ error: 'Failed to load asset' }, 500);
  }
}

assetsRoutes.on(['GET', 'HEAD'], '/assets/:personId/*', handleAssetRequest);
