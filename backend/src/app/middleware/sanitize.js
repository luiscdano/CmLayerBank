const sanitizeValue = (val) => {
  if (typeof val === 'string') {
    return val.replace(/<[^>]*>?/gm, '');
  }
  return val;
};

const deepSanitize = (obj) => {
  if (Array.isArray(obj)) return obj.map(deepSanitize);
  if (obj && typeof obj === 'object') {
    return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, deepSanitize(v)]));
  }
  return sanitizeValue(obj);
};

const sanitizeMiddleware = (req, _res, next) => {
  if (req.body) req.body = deepSanitize(req.body);
  if (req.query) req.query = deepSanitize(req.query);
  if (req.params) req.params = deepSanitize(req.params);
  next();
};

export default sanitizeMiddleware;
