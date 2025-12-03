import { z } from 'zod';

const requestSchema = z.object({
  amount: z.coerce.number(),
  termMonths: z.coerce.number().int().min(1).max(12).optional(),
  purpose: z.string().max(255).optional()
});

const evaluateSchema = z.object({});

const disburseSchema = z.object({
  accountId: z.string().uuid()
});

const repaySchema = z.object({
  accountId: z.string().uuid()
});

const validate = (schema) => (req, res, next) => {
  const target = schema === evaluateSchema ? req.body || {} : req.body;
  const result = schema.safeParse(target);
  if (!result.success) {
    return res.status(422).json({ message: 'Datos inválidos', errors: result.error.format() });
  }
  req.body = result.data;
  return next();
};

export const validateMicroloanRequest = validate(requestSchema);
export const validateMicroloanDisburse = validate(disburseSchema);
export const validateMicroloanRepay = validate(repaySchema);
