import { z } from 'zod';

const settingsSchema = z.object({
  ghostMode: z.boolean().optional(),
  hiddenAccounts: z.array(z.string().uuid()).optional(),
  privacyRules: z.record(z.any()).optional(),
  dynamicLocks: z.record(z.any()).optional(),
  biometricsPlaceholder: z.boolean().optional(),
  securityProfile: z
    .object({
      mfaEnabled: z.boolean().optional(),
      deviceBinding: z.boolean().optional(),
      trustedDevices: z.array(z.string()).optional(),
      spendLimits: z
        .object({
          perTransaction: z.number().min(0).optional(),
          daily: z.number().min(0).optional()
        })
        .optional()
    })
    .optional()
});

const ghostSchema = z.object({
  enabled: z.boolean()
});

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(422).json({ message: 'Datos inválidos', errors: result.error.format() });
  }
  req.body = result.data;
  return next();
};

export const validateLayerShieldSettings = validate(settingsSchema);
export const validateGhostToggle = validate(ghostSchema);
