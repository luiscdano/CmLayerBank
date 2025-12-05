import accountRepository from '../../domain/repositories/accountRepository.js';
import cardRepository from '../../domain/repositories/cardRepository.js';
import crypto from 'node:crypto';

const generateLast4 = () => String(1000 + Math.floor(Math.random() * 9000));
const generateCvv = () => String(Math.floor(100 + Math.random() * 900));

class CardService {
  async issueCard(userId, payload) {
    const account = await accountRepository.findByIdForUser(payload.accountId, userId);
    if (!account) {
      const error = new Error('La cuenta no pertenece al usuario');
      error.status = 400;
      throw error;
    }

    const isVirtualProtect = payload.type === 'virtual_protect';
    const cvv = isVirtualProtect ? generateCvv() : null;
    const card = await cardRepository.create({
      userId,
      accountId: account.id,
      type: payload.type || 'debit',
      brand: payload.brand || 'VISA',
      last4: generateLast4(),
      creditLimit: payload.creditLimit || 0,
      metadata: {
        issuedAt: new Date().toISOString(),
        protect: isVirtualProtect,
        features: isVirtualProtect
          ? { cvvRotating: true, freezeByDefault: false, onlineOnly: true, cvv }
          : {},
        cvvPreview: cvv ? `${cvv[0]}**` : undefined
      }
    });
    return this.serialize(card);
  }

  async list(userId) {
    const cards = await cardRepository.listByUser(userId);
    return cards.map((card) => this.serialize(card));
  }

  async updateStatus(userId, cardId, status) {
    const card = await cardRepository.findByIdForUser(cardId, userId);
    if (!card) {
      const error = new Error('Tarjeta no encontrada');
      error.status = 404;
      throw error;
    }
    const updated = await cardRepository.updateStatus(card.id, status);
    return this.serialize(updated);
  }

  serialize(card) {
    return {
      id: card.id,
      userId: card.userId,
      accountId: card.accountId,
      type: card.type,
      brand: card.brand,
      last4: card.last4,
      status: card.status,
      creditLimit: card.creditLimit,
      metadata: card.metadata,
      createdAt: card.createdAt,
      updatedAt: card.updatedAt
    };
  }
}

const cardService = new CardService();
export default cardService;
