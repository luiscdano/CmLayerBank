import transactionRepository from '../../domain/repositories/transactionRepository.js';
import bnplOrderRepository from '../../domain/repositories/bnplOrderRepository.js';

const SPENDING_TYPES = ['withdraw', 'transfer_out', 'payment', 'purchase'];

class BehaviorService {
  buildFlag(key, level, message, detail = {}) {
    return { key, level, message, detail };
  }

  categoryConcentration(transactions) {
    const spending = transactions.filter((t) => SPENDING_TYPES.includes(t.type));
    const totals = spending.reduce((acc, tx) => {
      const cat = tx.metadata?.category || 'otros';
      const amount = Math.abs(Number(tx.amount || 0));
      acc[cat] = (acc[cat] || 0) + amount;
      return acc;
    }, {});
    const total = Object.values(totals).reduce((a, b) => a + b, 0);
    if (!total) return null;
    const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
    const [topCat, topVal] = sorted[0];
    const ratio = topVal / total;
    if (ratio >= 0.5) {
      return this.buildFlag('spending_concentrated', 'warn', `El ${Math.round(ratio * 100)}% del gasto está en ${topCat}`, {
        category: topCat,
        share: Number(ratio.toFixed(2))
      });
    }
    return null;
  }

  trendIncreasing(transactions) {
    const now = Date.now();
    const windowMs = 30 * 24 * 60 * 60 * 1000;
    const spending = transactions.filter((t) => SPENDING_TYPES.includes(t.type));
    const sumInWindow = (start, end) =>
      spending
        .filter((tx) => {
          const ts = new Date(tx.createdAt).getTime();
          return ts >= start && ts < end;
        })
        .reduce((acc, tx) => acc + Math.abs(Number(tx.amount || 0)), 0);

    const last = sumInWindow(now - windowMs, now);
    const prev = sumInWindow(now - 2 * windowMs, now - windowMs);
    if (prev > 0 && last > prev * 1.2) {
      return this.buildFlag('spending_increasing', 'warn', 'Gasto creciente >20% vs periodo previo', {
        last30d: Number(last.toFixed(2)),
        prev30d: Number(prev.toFixed(2))
      });
    }
    return null;
  }

  bnplDependency(bnplOrders, transactions) {
    const last90 = Date.now() - 90 * 24 * 60 * 60 * 1000;
    const recentOrders = bnplOrders.filter((o) => new Date(o.createdAt).getTime() >= last90);
    const bnplTotal = recentOrders.reduce((acc, o) => acc + Number(o.amount || 0), 0);
    const spendingTotal = transactions
      .filter((t) => SPENDING_TYPES.includes(t.type))
      .reduce((acc, t) => acc + Math.abs(Number(t.amount || 0)), 0);
    if (!recentOrders.length) {
      return this.buildFlag('bnpl_low_usage', 'info', 'Uso de BNPL bajo o inexistente', { orders: 0 });
    }
    const share = spendingTotal ? bnplTotal / spendingTotal : 0;
    if (share >= 0.3) {
      return this.buildFlag('bnpl_high_dependence', 'warn', 'Dependencia alta de BNPL (>30% del gasto)', {
        bnplTotal: Number(bnplTotal.toFixed(2)),
        spendingTotal: Number(spendingTotal.toFixed(2)),
        share: Number(share.toFixed(2))
      });
    }
    return this.buildFlag('bnpl_balanced', 'info', 'Uso de BNPL moderado', {
      orders: recentOrders.length,
      share: Number(share.toFixed(2))
    });
  }

  async getFlags(userId) {
    const [transactions, bnplOrders] = await Promise.all([
      transactionRepository.listByUser(userId, { limit: 200 }),
      bnplOrderRepository.listByUser(userId)
    ]);

    const safeTx = transactions || [];
    const safeBnpl = bnplOrders || [];

    const flags = [];
    const catFlag = this.categoryConcentration(safeTx);
    if (catFlag) flags.push(catFlag);

    const trendFlag = this.trendIncreasing(safeTx);
    if (trendFlag) flags.push(trendFlag);

    const bnplFlag = this.bnplDependency(safeBnpl, safeTx);
    if (bnplFlag) flags.push(bnplFlag);

    return { flags };
  }
}

const behaviorService = new BehaviorService();
export default behaviorService;
