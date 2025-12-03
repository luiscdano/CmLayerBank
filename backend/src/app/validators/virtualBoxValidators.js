import { z } from 'zod';

const createBoxSchema = z.object({
  name: z.string().min(3),
  description: z.string().max(255).optional(),
  rules: z.record(z.any()).optional(),
  multiSig: z.boolean().optional()
});

const memberSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(['owner', 'member', 'approver']).optional(),
  approvalsRequired: z.number().int().min(1).max(5).optional()
});

const transactionSchema = z.object({
  type: z.enum(['deposit', 'withdraw']),
  amount: z.coerce.number().positive('Monto inválido'),
  description: z.string().max(255).optional(),
  accountId: z.string().uuid()
});

const approvalSchema = z.object({
  approve: z.boolean(),
  accountId: z.string().uuid()
});

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(422).json({ message: 'Datos inválidos', errors: result.error.format() });
  }
  req.body = result.data;
  return next();
};

export const validateCreateBox = validate(createBoxSchema);
export const validateAddBoxMember = validate(memberSchema);
export const validateBoxTransaction = validate(transactionSchema);
export const validateBoxApproval = validate(approvalSchema);
