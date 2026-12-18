import { describe, it, expect, vi, beforeEach } from 'vitest';

const inseridos = [];
const agregacoes = [];
vi.mock('mongodb', () => ({
  MongoClient: class {
    async connect() {}
    db() {
      return {
        collection: () => ({
          createIndex: async () => {},
          insertOne: async (doc) => { inseridos.push(structuredClone(doc)); return { insertedId: 'x' }; },
          aggregate: (pipeline) => ({ toArray: async () => { agregacoes.push(pipeline); return [{ country: 'BR', accesses: 2, events: 5 }]; } }),
        }),
      };
    }
  },
}));

process.env.MONGODB_URI = 'mongodb://teste';
const { default: handler } = await import('./events.js');

const resposta = () => {
  const res = { statusCode: 200, body: undefined, headers: {} };
  res.setHeader = (k, v) => { res.headers[k] = v; };
  res.status = (c) => { res.statusCode = c; return res; };
  res.json = (b) => { res.body = b; return res; };
  res.end = () => res;
  return res;
};

const evento = (extra = {}) => ({
  id: '1', timestamp: '2026-12-18T10:00:00.000Z', eventType: 'page_view', sessionId: 's1',
  data: { page: '/' }, userAgent: 'x', ...extra,
});

describe('POST /api/analytics/events', () => {
  beforeEach(() => { inseridos.length = 0; agregacoes.length = 0; });

  it('grava o país vindo da Vercel e nunca o IP', async () => {
    const res = resposta();
    await handler({
      method: 'POST', url: '/api/analytics/events',
      headers: { 'x-vercel-ip-country': 'US', 'x-forwarded-for': '203.0.113.9' },
      body: evento({ ipAddress: '203.0.113.9', location: 'rua tal' }),
    }, res);
    expect(res.statusCode).toBe(201);
    expect(inseridos[0].country).toBe('US');
    expect(inseridos[0]).not.toHaveProperty('ipAddress');
    expect(inseridos[0]).not.toHaveProperty('location');
    expect(JSON.stringify(inseridos[0])).not.toContain('203.0.113.9');
  });

  it('ignora país forjado pelo cliente', async () => {
    const res = resposta();
    await handler({ method: 'POST', url: '/', headers: { 'x-vercel-ip-country': 'BR' }, body: evento({ country: 'JP' }) }, res);
    expect(inseridos[0].country).toBe('BR');
  });

  it('sem cabeçalho de país grava null (e não o valor do cliente)', async () => {
    const res = resposta();
    await handler({ method: 'POST', url: '/', headers: {}, body: evento({ country: 'JP' }) }, res);
    expect(inseridos[0].country).toBeNull();
  });
});

describe('GET /api/analytics/events?view=countries', () => {
  it('devolve a contagem agregada por país', async () => {
    const res = resposta();
    await handler({ method: 'GET', url: '/', headers: {}, query: { view: 'countries', startDate: '2026-12-01T00:00:00.000Z' } }, res);
    expect(res.body).toEqual([{ country: 'BR', accesses: 2, events: 5 }]);
    expect(agregacoes[0][0].$match.timestamp.$gte).toBe('2026-12-01T00:00:00.000Z');
  });
});
