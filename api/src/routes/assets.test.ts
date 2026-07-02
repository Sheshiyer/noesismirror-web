import { describe, expect, it } from 'vitest';
import { Hono } from 'hono';
import type { Bindings, Variables } from '../index';
import { assetsRoutes } from './assets';
import { sniffMediaMimeType } from './assets';

const ftypDash = new Uint8Array([
  0x00, 0x00, 0x00, 0x18,
  0x66, 0x74, 0x79, 0x70,
  0x64, 0x61, 0x73, 0x68,
  0x00, 0x00, 0x00, 0x00,
]);

describe('sniffMediaMimeType', () => {
  it('serves an audio-path ftyp asset as audio/mp4 even when named .mp3', () => {
    expect(sniffMediaMimeType('audio/deep-dive-long.mp3', ftypDash, 'audio/mpeg')).toBe('audio/mp4');
  });

  it('serves a video-path ftyp asset as video/mp4', () => {
    expect(sniffMediaMimeType('video/video-brief.mp4', ftypDash, 'video/mp4')).toBe('video/mp4');
  });

  it('keeps true MP3 signatures as audio/mpeg', () => {
    expect(sniffMediaMimeType('audio/file.mp3', new Uint8Array([0x49, 0x44, 0x33]), 'audio/mpeg')).toBe('audio/mpeg');
    expect(sniffMediaMimeType('audio/file.mp3', new Uint8Array([0xff, 0xfb]), 'audio/mpeg')).toBe('audio/mpeg');
  });
});

class FakeR2Object {
  readonly size: number;
  readonly body: ReadableStream<Uint8Array>;

  constructor(private readonly bytes: Uint8Array) {
    this.size = bytes.length;
    this.body = new Response(bytes).body as ReadableStream<Uint8Array>;
  }

  async arrayBuffer(): Promise<ArrayBuffer> {
    return this.bytes.buffer.slice(
      this.bytes.byteOffset,
      this.bytes.byteOffset + this.bytes.byteLength,
    ) as ArrayBuffer;
  }
}

function createMediaBytes(size = 2048): Uint8Array {
  const bytes = new Uint8Array(size);
  bytes.set([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70], 0);
  for (let i = 8; i < size; i += 1) {
    bytes[i] = i % 251;
  }
  return bytes;
}

function createEnv(bytes = createMediaBytes()): Bindings {
  const bucket = {
    head: async (key: string) =>
      key === 'harshita/video/video-brief.mp4' ? { size: bytes.length } : null,
    get: async (_key: string, options?: { range?: { offset: number; length?: number } }) => {
      const range = options?.range;
      if (!range) return new FakeR2Object(bytes);

      const end = range.length === undefined
        ? bytes.length
        : Math.min(range.offset + range.length, bytes.length);
      return new FakeR2Object(bytes.slice(range.offset, end));
    },
  };

  const db = {
    prepare: () => ({
      bind: () => ({
        first: async () => ({ granted: 1 }),
      }),
    }),
  };

  return {
    PACKS: bucket as unknown as R2Bucket,
    DB: db as unknown as D1Database,
    CF_ACCESS_AUD: 'development',
    CF_ACCESS_TEAM: 'test',
  };
}

function createAssetsApp() {
  const app = new Hono<{ Bindings: Bindings; Variables: Variables }>();
  app.use('/api/*', async (c, next) => {
    c.set('email', 'dev@localhost');
    await next();
  });
  app.route('/api', assetsRoutes);
  return app;
}

async function responseBytes(response: Response): Promise<Uint8Array> {
  return new Uint8Array(await response.arrayBuffer());
}

describe('assetsRoutes media ranges', () => {
  it('serves a bounded byte range with Content-Range metadata', async () => {
    const app = createAssetsApp();
    const response = await app.request(
      '/api/assets/harshita/video/video-brief.mp4',
      { headers: { Range: 'bytes=0-1023' } },
      createEnv(),
    );

    expect(response.status).toBe(206);
    expect(response.headers.get('Content-Type')).toBe('video/mp4');
    expect(response.headers.get('Accept-Ranges')).toBe('bytes');
    expect(response.headers.get('Content-Range')).toBe('bytes 0-1023/2048');
    expect(response.headers.get('Content-Length')).toBe('1024');
    expect(await responseBytes(response)).toHaveLength(1024);
  });

  it('serves an open-ended byte range to the asset end', async () => {
    const app = createAssetsApp();
    const response = await app.request(
      '/api/assets/harshita/video/video-brief.mp4',
      { headers: { Range: 'bytes=1024-' } },
      createEnv(),
    );

    expect(response.status).toBe(206);
    expect(response.headers.get('Content-Range')).toBe('bytes 1024-2047/2048');
    expect(response.headers.get('Content-Length')).toBe('1024');
    expect(await responseBytes(response)).toHaveLength(1024);
  });

  it('serves a suffix byte range from the asset tail', async () => {
    const app = createAssetsApp();
    const response = await app.request(
      '/api/assets/harshita/video/video-brief.mp4',
      { headers: { Range: 'bytes=-512' } },
      createEnv(),
    );

    expect(response.status).toBe(206);
    expect(response.headers.get('Content-Range')).toBe('bytes 1536-2047/2048');
    expect(response.headers.get('Content-Length')).toBe('512');
    expect(await responseBytes(response)).toHaveLength(512);
  });

  it('returns 416 for unsatisfiable ranges', async () => {
    const app = createAssetsApp();
    const response = await app.request(
      '/api/assets/harshita/video/video-brief.mp4',
      { headers: { Range: 'bytes=4096-' } },
      createEnv(),
    );

    expect(response.status).toBe(416);
    expect(response.headers.get('Accept-Ranges')).toBe('bytes');
    expect(response.headers.get('Content-Range')).toBe('bytes */2048');
    expect(response.headers.get('Content-Length')).toBe('0');
  });

  it('serves HEAD metadata without a response body', async () => {
    const app = createAssetsApp();
    const response = await app.request(
      '/api/assets/harshita/video/video-brief.mp4',
      { method: 'HEAD' },
      createEnv(),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('video/mp4');
    expect(response.headers.get('Content-Length')).toBe('2048');
    expect(await response.text()).toBe('');
  });
});
