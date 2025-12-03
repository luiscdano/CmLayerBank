import { z } from 'zod';

const depositWithdrawSchema = z.object({
  accountId: z.string().uuid(),
  amount: z.coerce.number().positive('Monto debe ser positivo'),
  description: z.string().max(255).optional(),
  subaccountId: z.string().uuid().optional()
});

const transferSchema = z
  .object({
    fromAccountId: z.string().uuid(),
    toAccountId: z.string().uuid(),
    amount: z.coerce.number().positive(),
    description: z.string().optional()
  })
  .refine(
    (data) => data.fromAccountId !== data.toAccountId,
    {
      path: ['toAccountId'],
      message: 'La cuenta destino debe ser distinta a la de origen'
    }
  );

const reversalSchema = z.object({
  transactionId: z.string().uuid(),
  reason: z.string().max(255).optional()
});

const listSchema = z.object({
  accountId: z.string().uuid().optional(),
  limit: z.coerce.number().min(1).max(500).optional()
});

export const validate = (schema, source = 'body') => (req, res, next) => {
  const target = source === 'query' ? req.query : req.body;
  const result = schema.safeParse(target);
  if (!result.success) {
    return res.status(422).json({ message: 'Datos inválidos', errors: result.error.format() });
  }
  if (source === 'query') {
    req.query = result.data;
  } else {
    req.body = result.data;
  }
  req.validated = result.data;
  return next();
};

export const validateDeposit = validate(depositWithdrawSchema);
export const validateWithdraw = validate(depositWithdrawSchema);
export const validateTransfer = validate(transferSchema);
export const validateReversal = validate(reversalSchema);
export const validateTransactionList = validate(listSchema, 'query');
export { transferSchema };
