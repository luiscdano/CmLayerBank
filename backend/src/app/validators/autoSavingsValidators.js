import { z } from 'zod';

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(422).json({ message: 'Datos inválidos', errors: result.error.format() });
  }
  req.body = result.data;
  return next();
};

const createSchema = z.object({
  accountId: z.string().uuid(),
  amount: z.number().positive('Monto debe ser positivo'),
  frequency: z.enum(['weekly', 'monthly']),
  nextRun: z.string().datetime().optional()
});

const toggleSchema = z.object({
  status: z.enum(['active', 'paused'])
});

export const validateCreateAutomation = validate(createSchema);
export const validateToggleAutomation = validate(toggleSchema);
