import type { Env } from './access';

/** Tipe minimal konteks Cloudflare Pages Functions (tanpa dependensi tambahan). */
export interface Ctx {
  request: Request;
  env: Env;
  next: () => Promise<Response>;
  waitUntil: (p: Promise<unknown>) => void;
}
export type Handler = (ctx: Ctx) => Promise<Response> | Response;
