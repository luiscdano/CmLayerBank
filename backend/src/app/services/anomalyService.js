import transactionRepository from '../../domain/repositories/transactionRepository.js';
import bnplOrderRepository from '../../domain/repositories/bnplOrderRepository.js';

const SPENDING_TYPES = ['withdraw', 'transfer_out', 'payment', 'purchase'];

class AnomalyService {
  build(key, level, message, detail = {}) {
    return { key, level, message, detail };
  }

  highAmount(transactions) {
    const spending = transactions.filter((t) => SPENDING_TYPES.includes(t.type));
    if (!spending.length) return null;
    const avg =
      spending.reduce((acc, tx) => acc + Math.abs(Number(tx.amount || 0)), 0) / spending.length;
    const threshold = avg * 3;
    const outlier = spending.find((t) => Math.abs(Number(t.amount || 0)) > threshold && threshold > 0);
    if (outlier) {
      return this.build('amount_outlier', 'alert', 'Transacción muy superior al promedio', {
        avg: Number(avg.toFixed(2)),
        amount: Number(outlier.amount),
        threshold: Number(threshold.toFixed(2)),
        txId: outlier.id
      });
    }
    return null;
  }

  repeatedTransactions(transactions) {
    const windowMs = 10 * 60 * 1000; // 10 minutos
    const sorted = [...transactions].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    for (let i = 1; i < sorted.length; i += 1) {
      const prev = sorted[i - 1];
      const curr = sorted[i];
      const delta = new Date(curr.createdAt).getTime() - new Date(prev.createdAt).getTime();
      if (
        Math.abs(Number(curr.amount || 0)) === Math.abs(Number(prev.amount || 0)) &&
        delta <= windowMs
      ) {
        return this.build('repeated_amount', 'warn', 'Transacciones repetidas en intervalo corto', {
          amount: Number(curr.amount),
          deltaMs: delta,
          txIds: [prev.id, curr.id]
        });
      }
    }
    return null;
  }

  unusualBnplUsage(bnplOrders) {
    const now = Date.now();
    const last30 = bnplOrders.filter(
      (o) => new Date(o.createdAt).getTime() >= now - 30 * 24 * 60 * 60 * 1000
    );
    const prev60 = bnplOrders.filter(
      (o) =>
        new Date(o.createdAt).getTime() < now - 30 * 24 * 60 * 60 * 1000 &&
        new Date(o.createdAt).getTime() >= now - 90 * 24 * 60 * 60 * 1000
    );
    if (prev60.length === 0 && last30.length >= 3) {
      return this.build('bnpl_spike', 'warn', 'Uso de BNPL inusualmente alto vs historial', {
        last30: last30.length,
        prev60: prev60.length
      });
    }
    if (prev60.length > 0 && last30.length >= prev60.length * 2 && last30.length >= 3) {
      return this.build('bnpl_spike', 'warn', 'Uso de BNPL duplicado vs periodo previo', {
        last30: last30.length,
        prev60: prev60.length
      });
    }
    return null;
  }

  async detect(userId) {
    const [transactions, bnplOrders] = await Promise.all([
      transactionRepository.listByUser(userId, { limit: 200 }),
      bnplOrderRepository.listByUser(userId)
    ]);

    const safeTx = transactions || [];
    const safeBnpl = bnplOrders || [];

    const anomalies = [];
    const amountFlag = this.highAmount(safeTx);
    if (amountFlag) anomalies.push(amountFlag);

    const repeatedFlag = this.repeatedTransactions(safeTx);
    if (repeatedFlag) anomalies.push(repeatedFlag);

    const bnplFlag = this.unusualBnplUsage(safeBnpl);
    if (bnplFlag) anomalies.push(bnplFlag);

    return { anomalies };
  }
}

const anomalyService = new AnomalyService();
export default anomalyService;
