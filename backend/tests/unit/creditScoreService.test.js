import { jest } from '@jest/globals';

const upsertScore = jest.fn();
const listHistory = jest.fn().mockResolvedValue([]);
const getScore = jest.fn();
const listByUserTransactions = jest.fn();

jest.unstable_mockModule('../../src/domain/repositories/creditScoreRepository.js', () => ({
  __esModule: true,
  default: {
    upsertScore,
    listHistory,
    getScore
  }
}));

jest.unstable_mockModule('../../src/domain/repositories/transactionRepository.js', () => ({
  __esModule: true,
  default: {
    listByUser: listByUserTransactions
  }
}));

let creditScoreService;

beforeEach(async () => {
  jest.resetModules();
  upsertScore.mockClear();
  listHistory.mockClear();
  getScore.mockClear();
  listByUserTransactions.mockClear();
  listByUserTransactions.mockResolvedValue([]);
  ({ default: creditScoreService } = await import('../../src/app/services/creditScoreService.js'));
});

describe('creditScoreService', () => {
  test('refreshScore calcula y guarda score con segmento y explicacion', async () => {
    getScore.mockResolvedValue(null);
    upsertScore.mockResolvedValue({ score: 780, factors: { puntualidad: 0.9, volumen: 0.8, categorias: 0.7 } });

    const result = await creditScoreService.refreshScore('00000000-0000-0000-0000-000000000001', {
      ingresos: 1,
      habitos: 0.8,
      puntualidad: 0.9,
      metas: 0.7
    });

    expect(upsertScore).toHaveBeenCalled();
    expect(result.score.score).toBeDefined();
    expect(result.score.segment).toBe('Muy Bajo');
    expect(result.score.explained).toBeDefined();
    expect(result.score.explained[0].factor).toBeDefined();
  });

  test('getScore crea score inicial si no existe', async () => {
    getScore.mockResolvedValue(null);
    upsertScore.mockResolvedValue({ score: 500 });
    listHistory.mockResolvedValue([]);

    const result = await creditScoreService.getScore('00000000-0000-0000-0000-000000000002');
    expect(upsertScore).toHaveBeenCalled();
    expect(result.score.score).toBeDefined();
  });

  test('segmenta score Medio correctamente', async () => {
    getScore.mockResolvedValue({ score: 620, factors: { puntualidad: 0.5, volumen: 0.5, categorias: 0.5 } });
    listHistory.mockResolvedValue([]);
    const result = await creditScoreService.getScore('00000000-0000-0000-0000-000000000003');
    expect(result.score.segment).toBe('Medio');
  });
});
