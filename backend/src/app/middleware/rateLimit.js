import rateLimit from 'express-rate-limit';

const rateLimitMiddleware = ({ windowMs = 60_000, max = 20, message = 'Too many requests' } = {}) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message
  });

export default rateLimitMiddleware;
