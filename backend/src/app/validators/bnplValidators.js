import { z } from 'zod';

const createSchema = z.object({
  merchantId: z.string().uuid().optional(),
  amount: z.coerce.number().positive('Monto debe ser mayor a 0').optional(),
  installments: z.enum(['3', '4']).transform((v) => Number(v)).optional(),
  description: z.string().max(255).optional(),
  qrData: z.string().optional(),
  merchantName: z.string().optional(),
  retries: z.coerce.number().int().min(0).optional()
});

const paymentSchema = z.object({
  installmentId: z.string().uuid(),
  amount: z.coerce.number().positive('Monto debe ser mayor a 0').optional()
});

const merchantSchema = z.object({
  name: z.string().min(2),
  category: z.string().min(2),
  qrPayload: z.record(z.any()).optional()
});

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(422).json({ message: 'Datos inválidos', errors: result.error.format() });
  }
  req.body = result.data;
  return next();
};

export const validateBnplCreate = validate(createSchema);
export const validateBnplPayment = validate(paymentSchema);
export const validateMerchant = validate(merchantSchema);
