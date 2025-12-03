import { z } from 'zod';

const refreshSchema = z.object({
  ingresos: z.coerce.number().min(0).max(1).optional(),
  habitos: z.coerce.number().min(0).max(1).optional(),
  puntualidad: z.coerce.number().min(0).max(1).optional(),
  metas: z.coerce.number().min(0).max(1).optional()
});

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(422).json({ message: 'Datos inválidos', errors: result.error.format() });
  }
  req.body = result.data;
  return next();
};

export const validateCreditScoreRefresh = validate(refreshSchema);
