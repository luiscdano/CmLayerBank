import { z } from 'zod';

const checkoutSchema = z.object({
  amount: z.number().positive(),
  installments: z.number().int().positive().max(12).optional(),
  description: z.string().optional(),
  merchantId: z.string().uuid().optional(),
  productId: z.string().optional()
});

export const validateCheckout = (req, res, next) => {
  const parsed = checkoutSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(422).json({ message: 'Datos inválidos', errors: parsed.error.format() });
  }
  req.body = parsed.data;
  return next();
};
