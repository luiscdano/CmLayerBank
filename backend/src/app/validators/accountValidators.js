import { z } from 'zod';

const createAccountSchema = z.object({
  name: z.string().min(3, 'Nombre muy corto'),
  type: z.enum(['checking', 'savings', 'goal']).default('checking'),
  currency: z.enum(['DOP', 'USD']).default('DOP')
});

const createSubaccountSchema = z.object({
  name: z.string().min(3, 'Nombre muy corto'),
  goalAmount: z.coerce.number().positive('Meta debe ser positiva').optional()
});

const transactionSchema = z.object({
  type: z.enum(['deposit', 'withdraw']),
  amount: z.coerce.number().positive('Monto debe ser mayor a 0'),
  description: z.string().max(255).optional(),
  subaccountId: z.string().uuid().optional()
});

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(422).json({ message: 'Datos inválidos', errors: result.error.format() });
  }
  req.body = result.data;
  return next();
};

export const validateCreateAccount = validate(createAccountSchema);
export const validateCreateSubaccount = validate(createSubaccountSchema);
export const validateTransaction = validate(transactionSchema);
