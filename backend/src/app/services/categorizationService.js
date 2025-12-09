const CATEGORY_KEYWORDS = {
  food: ['food', 'comida', 'restaurant', 'burger', 'pizza', 'sushi', 'kfc', 'mcdonald', 'subway'],
  grocery: ['super', 'market', 'supermarket', 'grocery', 'sirena', 'jumbo', 'plaza lama'],
  transport: ['uber', 'taxi', 'metro', 'gas', 'combustible', 'fuel', 'transport'],
  tech: ['apple', 'google', 'play', 'tech', 'electronics', 'phone', 'laptop', 'pc', 'computer'],
  fashion: ['ropa', 'zapato', 'moda', 'fashion', 'store', 'boutique'],
  bills: ['factura', 'bill', 'electric', 'agua', 'claro', 'altice', 'viva', 'luz', 'energy'],
  travel: ['hotel', 'booking', 'airbnb', 'flight', 'viaje', 'travel'],
  entertainment: ['netflix', 'spotify', 'hbo', 'cine', 'cinema', 'movie', 'ticket'],
  health: ['farmacia', 'pharmacy', 'salud', 'health', 'doctor', 'clinic'],
  education: ['colegi', 'school', 'universidad', 'udemy', 'coursera'],
  kids: ['toy', 'juguete', 'kids', 'child', 'niños', 'teens']
};

const KNOWN_MERCHANTS = {
  'la sirena': 'grocery',
  jumbo: 'grocery',
  tecnoplus: 'tech',
  modard: 'fashion'
};

const pickCategory = (description = '', merchantName = '') => {
  const text = `${description} ${merchantName}`.toLowerCase();
  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((k) => text.includes(k))) return cat;
  }
  const merchantKey = merchantName.toLowerCase();
  if (merchantKey && KNOWN_MERCHANTS[merchantKey]) return KNOWN_MERCHANTS[merchantKey];
  return 'otros';
};

export const categorizeTransaction = ({ description, metadata, merchantName }) => {
  const existingCat = metadata?.category;
  const existingMerchant = metadata?.merchant || merchantName;
  const category = existingCat || pickCategory(description || '', existingMerchant || '');
  const merchant = existingMerchant || null;
  return { category, merchant };
};

export const CATEGORY_SEED = Object.keys(CATEGORY_KEYWORDS);

export default { categorizeTransaction, CATEGORY_SEED };
