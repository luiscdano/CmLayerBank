import { z } from 'zod';

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(422).json({ message: 'Datos inválidos', errors: result.error.format() });
  }
  req.body = result.data;
  return next();
};

const issueSchema = z.object({
  accountId: z.string().uuid(),
  type: z.enum(['debit', 'credit', 'virtual_protect']).optional(),
  brand: z.string().optional(),
  creditLimit: z.number().min(0).optional()
});

const statusSchema = z.object({
  status: z.enum(['active', 'blocked', 'cancelled'])
});

export const validateIssueCard = validate(issueSchema);
export const validateCardStatus = validate(statusSchema);
