import { z } from 'zod';

const createGroupSchema = z.object({
  name: z.string().min(3),
  description: z.string().max(255).optional(),
  settlementAccount: z.string().uuid().optional()
});

const memberSchema = z.object({
  userId: z.string().uuid(),
  weight: z.coerce.number().min(0.1).max(10).optional(),
  aiAdjustment: z.coerce.number().min(-0.5).max(0.5).optional()
});

const expenseSchema = z.object({
  amount: z.coerce.number().positive('Monto inválido'),
  description: z.string().max(255).optional(),
  paidBy: z.string().uuid(),
  autoSettle: z.boolean().optional()
});

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(422).json({ message: 'Datos inválidos', errors: result.error.format() });
  }
  req.body = result.data;
  return next();
};

export const validateCreateGroup = validate(createGroupSchema);
export const validateAddMember = validate(memberSchema);
export const validateExpense = validate(expenseSchema);
