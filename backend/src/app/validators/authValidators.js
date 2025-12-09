import { z } from 'zod';

const registerSchema = z.object({
  name: z.string().min(2, 'Nombre muy corto'),
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres')
});

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres')
});

const refreshSchema = z.object({
  refreshToken: z.string().min(10, 'Refresh token inválido')
});

const logoutSchema = z.object({
  refreshToken: z.string().min(10, 'Refresh token inválido')
});

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    const errors = result.error.format();
    return res.status(422).json({ message: 'Datos inválidos', errors });
  }

  req.body = result.data;
  return next();
};

export const validateRegister = validate(registerSchema);
export const validateLogin = validate(loginSchema);
export const validateRefresh = validate(refreshSchema);
export const validateLogout = validate(logoutSchema);
