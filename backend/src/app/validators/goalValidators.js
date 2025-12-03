import { z } from 'zod';

const baseGoalSchema = {
  name: z.string().min(3, 'Nombre muy corto'),
  description: z.string().max(255).optional(),
  targetAmount: z.coerce.number().positive('Meta debe ser mayor a 0'),
  accountId: z.string().uuid().optional(),
  deadline: z.string().optional(),
  powerSaveMode: z.boolean().optional(),
  roundUpTo: z.coerce.number().min(1).max(100).optional()
};

const createGoalSchema = z.object(baseGoalSchema);
const updateGoalSchema = z.object({
  name: baseGoalSchema.name.optional(),
  description: baseGoalSchema.description,
  targetAmount: baseGoalSchema.targetAmount.optional(),
  deadline: baseGoalSchema.deadline,
  status: z.enum(['active', 'paused', 'completed']).optional()
});

const contributeSchema = z.object({
  amount: z.coerce.number().positive('Monto debe ser positivo'),
  description: z.string().max(255).optional()
});

const togglePowerSaveSchema = z.object({
  enabled: z.boolean(),
  roundUpTo: baseGoalSchema.roundUpTo
});

const powerSaveSimulationSchema = z.object({
  transactionAmount: z.coerce.number().positive('Monto debe ser positivo')
});

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(422).json({ message: 'Datos inválidos', errors: result.error.format() });
  }
  req.body = result.data;
  return next();
};

export const validateCreateGoal = validate(createGoalSchema);
export const validateUpdateGoal = validate(updateGoalSchema);
export const validateContribute = validate(contributeSchema);
export const validateTogglePowerSave = validate(togglePowerSaveSchema);
export const validatePowerSaveSimulation = validate(powerSaveSimulationSchema);
