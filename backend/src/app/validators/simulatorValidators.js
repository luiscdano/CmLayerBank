import { z } from 'zod';

const loanSchema = z.object({
  amount: z.coerce.number().positive(),
  rate: z.coerce.number().positive(),
  termMonths: z.number().int().min(1)
});

const savingSchema = z.object({
  monthly: z.coerce.number().positive(),
  months: z.number().int().min(1),
  rate: z.coerce.number().min(0)
});

const investmentSchema = z.object({
  initial: z.coerce.number().nonnegative(),
  contribution: z.coerce.number().nonnegative(),
  rate: z.coerce.number().min(0),
  years: z.number().int().min(1)
});

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(422).json({ message: 'Datos inválidos', errors: result.error.format() });
  }
  req.body = result.data;
  return next();
};

export const validateLoanSimulation = validate(loanSchema);
export const validateSavingSimulation = validate(savingSchema);
export const validateInvestmentSimulation = validate(investmentSchema);
