import { z } from 'zod';

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(422).json({ message: 'Datos inválidos', errors: result.error.format() });
  }
  req.body = result.data;
  return next();
};

const simulationSchema = z.object({
  hasRecurrentPayments: z.boolean().optional(),
  hasCardUsage: z.boolean().optional()
});

export const validateInterestSimulation = validate(simulationSchema);
export const validateInterestApply = validate(simulationSchema);
