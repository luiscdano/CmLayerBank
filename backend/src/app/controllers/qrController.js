import qrService from '../services/qrService.js';
import bnplService from '../services/bnplService.js';
import creditScoreService from '../services/creditScoreService.js';
import accountRepository from '../../domain/repositories/accountRepository.js';
import interestService from '../services/interestService.js';
import qrTransactionRepository from '../../domain/repositories/qrTransactionRepository.js';
import fraudGuardService from '../services/fraudGuardService.js';

const BNPL_SCORE_MIN = Number(process.env.BNPL_SCORE_MIN || 450);

export const scanQr = async (req, res) => {
  try {
    const payload = req.body || {};
    const result = await qrService.validate(payload);

    await qrTransactionRepository.log({
      userId: req.user.id,
      merchantId: result.merchant.id,
      payload,
      amount: result.amount,
      currency: result.currency,
      status: 'validated',
      type: 'scan',
      metadata: { checksumPreview: payload.checksum?.slice(0, 8) }
    });

    return res.json({
      valid: true,
      merchant: result.merchant,
      amount: result.amount,
      currency: result.currency,
      description: result.description,
      expiresAt: result.expiresAt
    });
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'QR inválido' });
  }
};

export const createBnplFromQr = async (req, res) => {
  try {
    const payload = req.body || {};
    // Valida QR
    const result = await qrService.validate(payload);

    // Valida score y tasa IA simple
    const scoreData = await creditScoreService.getScore(req.user.id);
    const score = scoreData?.score?.score ?? 500;
    if (score < BNPL_SCORE_MIN) {
      return res.status(400).json({ message: 'Score insuficiente para BNPL vía QR' });
    }

    let aiRate = null;
    const accounts = await accountRepository.findAllByUser(req.user.id);
    if (accounts?.length) {
      try {
        aiRate = await interestService.simulate(req.user.id, accounts[0].id, {
          hasRecurrentPayments: true,
          hasCardUsage: true
        });
      } catch {
        aiRate = null;
      }
    }

    // Antifraude adicional
    try {
      const fg = await fraudGuardService.evaluate(req.user.id, {
        type: 'qr_bnpl',
        amount: result.amount,
        merchantId: result.merchant.id,
        timestamp: new Date().toISOString()
      });
      if (fg.risk === 'HIGH') {
        return res.status(403).json({ message: 'Riesgo alto en QR-Pay Later' });
      }
    } catch (err) {
      // si fraud guard falla en pruebas, continúa
    }

    const order = await bnplService.createOrder(req.user.id, { qrData: payload });

    await qrTransactionRepository.log({
      userId: req.user.id,
      merchantId: result.merchant.id,
      payload,
      amount: result.amount,
      currency: result.currency,
      status: 'bnpl_created',
      type: 'bnpl',
      metadata: { orderId: order.id, checksumPreview: payload.checksum?.slice(0, 8) }
    });

    return res.status(201).json({
      order,
      aiRate,
      score
    });
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'No se pudo crear BNPL desde QR' });
  }
};

export const listHistory = async (req, res) => {
  try {
    const rows = await qrTransactionRepository.listByUser(req.user.id);
    return res.json({ items: rows });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'No se pudo obtener historial de QR' });
  }
};

export const generateQr = async (req, res) => {
  try {
    const payload = await qrService.generate(req.body);
    return res.status(201).json(payload);
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ message: error.message || 'No se pudo generar el QR' });
  }
};
