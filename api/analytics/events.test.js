import { describe, it, expect } from 'vitest';
import { paisDaRequisicao, pipelineAcessosPorPais } from './events.js';

const req = (valor) => ({ headers: valor === undefined ? {} : { 'x-vercel-ip-country': valor } });

describe('paisDaRequisicao', () => {
  it('lê o código do país enviado pela Vercel', () => {
    expect(paisDaRequisicao(req('BR'))).toBe('BR');
    expect(paisDaRequisicao(req('us'))).toBe('US');
    expect(paisDaRequisicao(req(' es '))).toBe('ES');
  });

  it('devolve null quando o cabeçalho falta ou é inválido', () => {
    expect(paisDaRequisicao(req(undefined))).toBeNull();
    expect(paisDaRequisicao(req(''))).toBeNull();
    expect(paisDaRequisicao(req('XX'))).toBeNull();
    expect(paisDaRequisicao(req('BRA'))).toBeNull();
    expect(paisDaRequisicao(req('1A'))).toBeNull();
    expect(paisDaRequisicao({})).toBeNull();
  });

  it('aceita o cabeçalho repetido (array)', () => {
    expect(paisDaRequisicao({ headers: { 'x-vercel-ip-country': ['PT', 'BR'] } })).toBe('PT');
  });
});

describe('pipelineAcessosPorPais', () => {
  it('filtra pelo período informado', () => {
    const [{ $match }] = pipelineAcessosPorPais('2026-01-01T00:00:00.000Z', '2026-01-31T23:59:59.999Z');
    expect($match.timestamp.$gte).toBe('2026-01-01T00:00:00.000Z');
    expect($match.timestamp.$lte).toBe('2026-01-31T23:59:59.999Z');
  });

  it('sem período não filtra por data', () => {
    expect(pipelineAcessosPorPais()[0].$match).toEqual({});
  });

  it('conta cada visita (sessionId) uma vez e ignora o painel administrativo', () => {
    const p = pipelineAcessosPorPais();
    expect(p[1].$group._id).toBe('$sessionId');
    expect(p[2]).toEqual({ $match: { isAdmin: 0 } });
    expect(JSON.stringify(p[1].$group.isAdmin)).toContain('/dashboard');
  });

  it('agrupa os sem país como "unknown" e nunca expõe IP', () => {
    const p = pipelineAcessosPorPais();
    expect(JSON.stringify(p[3])).toContain('unknown');
    expect(JSON.stringify(p)).not.toMatch(/ipAddress/i);
  });
});
