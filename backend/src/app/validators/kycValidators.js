import { z } from 'zod';

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const errors = result.error.format();
    return res.status(422).json({ message: 'Datos inválidos', errors });
  }
  req.body = result.data;
  return next();
};

const initiateSchema = z.object({
  fullName: z.string().min(3, 'Nombre requerido'),
  documentType: z.string().min(2, 'Tipo de documento requerido'),
  documentNumber: z.string().min(3, 'Número de documento requerido'),
  selfieUrl: z.string().url('URL inválida').optional()
});

const verifySchema = z.object({
  otp: z.string().length(6, 'OTP debe tener 6 dígitos')
});

export const validateInitiateKyc = validate(initiateSchema);
export const validateVerifyKyc = validate(verifySchema);
