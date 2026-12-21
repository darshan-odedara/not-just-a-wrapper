import { DurableObject } from 'cloudflare:workers';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { snapshotSchema, emptyBackup, type Snapshot } from '../src/lib/storage/schema';

type Env = { ISSUER: string; AUDIENCE: string; OWNER_DIGEST: string };
const keys = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

async function identify(request: Request, env: Env) {
  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token) return;
  let jwks = keys.get(env.ISSUER);
  if (!jwks) {
    jwks = createRemoteJWKSet(new URL('/cdn-cgi/access/certs', env.ISSUER));
    keys.set(env.ISSUER, jwks);
  }
  const { payload } = await jwtVerify(token, jwks, {
    algorithms: ['RS256'],
    issuer: env.ISSUER,
    audience: env.AUDIENCE,
    requiredClaims: ['exp', 'email', 'sub'],
  });
  if (typeof payload.email !== 'string') return;
  const email = payload.email.toLowerCase();
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(email));
  const digest = Array.from(new Uint8Array(hash), (x) => x.toString(16).padStart(2, '0')).join('');
  if (digest === env.OWNER_DIGEST) return email;
}

// The revision check and write run synchronously in a single SQLite statement.
// A stale tab gets a conflict and must merge again with the latest snapshot.
export class Progress extends DurableObject {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.storage.sql.exec(
      'CREATE TABLE IF NOT EXISTS progress (id INTEGER PRIMARY KEY, revision INTEGER NOT NULL, data TEXT NOT NULL)',
    );
  }

  read(): Snapshot {
    const [row] = this.ctx.storage.sql
      .exec<{ revision: number; data: string }>('SELECT revision, data FROM progress WHERE id=1')
      .toArray();
    return row
      ? { revision: row.revision, backup: JSON.parse(row.data) }
      : { revision: 0, backup: emptyBackup() };
  }

  write({ revision, backup }: Snapshot) {
    const sql = this.ctx.storage.sql;
    const data = JSON.stringify(backup);
    const result =
      revision === 0
        ? sql.exec('INSERT OR IGNORE INTO progress VALUES (1, 1, ?)', data)
        : sql.exec(
            'UPDATE progress SET revision=revision+1,data=? WHERE id=1 AND revision=?',
            data,
            revision,
          );
    return result.rowsWritten > 0;
  }
}

const reply = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
  });

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/progress') return reply(null, 404);
    if (!['GET', 'PUT'].includes(request.method)) return reply(null, 405);
    const email = await identify(request, env).catch(() => undefined);
    if (!email) return reply(null, 401);
    const store = ctx.exports.Progress.getByName(email);
    if (request.method === 'GET') return reply({ email, ...(await store.read()) });
    if (request.headers.get('Origin') !== url.origin) return reply(null, 403);
    if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json')
      return reply(null, 415);
    const maxBytes = 1024 * 1024;
    const length = request.headers.get('Content-Length');
    if (!length || Number(length) > maxBytes) return reply(null, 413);
    const input = snapshotSchema.safeParse(await request.json().catch(() => null));
    if (!input.success) return reply(null, 400);
    if (!(await store.write(input.data))) return reply(null, 409);
    return reply({ revision: input.data.revision + 1 });
  },
} satisfies ExportedHandler<Env>;
