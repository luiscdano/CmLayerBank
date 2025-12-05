import bnplMerchantRepository from '../../domain/repositories/bnplMerchantRepository.js';
import bnplOrderRepository from '../../domain/repositories/bnplOrderRepository.js';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

class BnplService {
  splitSchedule(amount, installments) {
    const base = Math.floor((amount / installments) * 100) / 100;
    const schedule = [];
    let accumulated = 0;
    for (let i = 0; i < installments; i += 1) {
      const dueDate = new Date(Date.now() + WEEK_MS * i);
      const isLast = i === installments - 1;
      const installmentAmount = isLast ? Number((amount - accumulated).toFixed(2)) : base;
      accumulated += installmentAmount;
      schedule.push({
        number: i + 1,
        dueDate: dueDate.toISOString().slice(0, 10),
        amount: installmentAmount,
        status: 'pending'
      });
    }
    return schedule;
  }

  async listMerchants() {
    return bnplMerchantRepository.list();
  }

  async listOrders(userId) {
    return bnplOrderRepository.listByUser(userId);
  }

  async createOrder(userId, payload) {
    const installments = Number(payload.installments || 3);
    if (![3, 4].includes(installments)) {
      const error = new Error('Solo se permite Pay in 3 o Pay in 4');
      error.status = 400;
      throw error;
    }

    let merchantId = payload.merchantId;
    if (payload.qrData) {
      const parsed = this.parseQrData(payload.qrData);
      merchantId = parsed.merchantId || merchantId;
      payload.amount = payload.amount || parsed.amount;
      payload.description = payload.description || parsed.description;
    }

    const merchant = merchantId ? await bnplMerchantRepository.findById(merchantId) : null;
    const amount = Number(payload.amount || 0);
    if (!amount || amount <= 0) {
      const error = new Error('Monto inválido para BNPL');
      error.status = 400;
      throw error;
    }

    const order = await bnplOrderRepository.createOrder({
      userId,
      merchantId: merchant?.id || null,
      amount,
      installments,
      description: payload.description,
      metadata: {
        source: payload.qrData ? 'qr' : 'manual',
        merchantName: merchant?.name || payload.merchantName || 'N/A'
      }
    });
    const schedule = this.splitSchedule(amount, installments);
    const installmentsRows = await bnplOrderRepository.createInstallments(order.id, schedule);

    return { ...order, merchant, installments: installmentsRows };
  }

  parseQrData(qrData) {
    try {
      const decoded = JSON.parse(qrData);
      return {
        merchantId: decoded.merchantId || decoded.merchant || null,
        amount: decoded.amount ? Number(decoded.amount) : null,
        description: decoded.description || null
      };
    } catch (error) {
      return {};
    }
  }
}

const bnplService = new BnplService();
export default bnplService;
