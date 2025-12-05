import { jest } from '@jest/globals';

const upsertScore = jest.fn();
const listHistory = jest.fn().mockResolvedValue([]);
const getScore = jest.fn();

jest.unstable_mockModule('../../src/domain/repositories/creditScoreRepository.js', () => ({
  __esModule: true,
  default: {
    upsertScore,
    listHistory,
    getScore
  }
}));

let creditScoreService;

beforeEach(async () => {
  jest.resetModules();
  upsertScore.mockClear();
  listHistory.mockClear();
  getScore.mockClear();
  ({ default: creditScoreService } = await import('../../src/app/services/creditScoreService.js'));
});

describe('creditScoreService', () => {
  test('refreshScore calcula y guarda score', async () => {
    getScore.mockResolvedValue(null);
    upsertScore.mockResolvedValue({ score: 780 });

    const result = await creditScoreService.refreshScore('user-1', {
      ingresos: 1,
      habitos: 0.8,
      puntualidad: 0.9,
      metas: 0.7
    });

    expect(upsertScore).toHaveBeenCalled();
    expect(result.score.score).toBeDefined();
    expect(result.score.score).toBeGreaterThanOrEqual(400);
    expect(result.score.score).toBeLessThanOrEqual(800);
  });

  test('getScore crea score inicial si no existe', async () => {
    getScore.mockResolvedValue(null);
    upsertScore.mockResolvedValue({ score: 500 });
    listHistory.mockResolvedValue([]);

    const result = await creditScoreService.getScore('user-2');
    expect(upsertScore).toHaveBeenCalled();
    expect(result.score.score).toBeDefined();
  });
});
