import { z } from 'zod';

const createSharedGoalSchema = z.object({
  name: z.string().min(3),
  description: z.string().max(280).optional(),
  targetAmount: z.coerce.number().positive('Meta debe ser mayor a 0'),
  accountId: z.string().uuid().optional(),
  deadline: z.string().optional()
});

const contributionSchema = z.object({
  amount: z.coerce.number().positive('Monto debe ser positivo'),
  message: z.string().max(255).optional(),
  type: z.enum(['manual', 'autosave', 'power-save']).optional()
});

const inviteSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(['admin', 'contributor', 'viewer']).optional()
});

const messageSchema = z.object({
  content: z.string().min(1).max(500)
});

const autosaveSchema = z.object({
  enabled: z.boolean(),
  amount: z.coerce.number().positive('Monto inválido').optional(),
  frequency: z.enum(['weekly', 'biweekly', 'monthly']).optional(),
  nextRun: z.string().optional()
});

const powerSaveSchema = z.object({
  enabled: z.boolean(),
  roundUpTo: z.coerce.number().min(1).max(200).optional()
});

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(422).json({ message: 'Datos inválidos', errors: result.error.format() });
  }
  req.body = result.data;
  return next();
};

export const validateCreateSharedGoal = validate(createSharedGoalSchema);
export const validateContribution = validate(contributionSchema);
export const validateInviteMember = validate(inviteSchema);
export const validateSharedMessage = validate(messageSchema);
export const validateAutosave = validate(autosaveSchema);
export const validateSharedPowerSave = validate(powerSaveSchema);
