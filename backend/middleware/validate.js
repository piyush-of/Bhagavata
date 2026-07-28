const { ApiError } = require('./errorHandler');

// Validates req[part] (default: body) against a Zod schema.
// Replaces the "trust req.body directly" pattern from the original routes.
function validate(schema, part = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      const details = result.error.issues.map((i) => ({
        path: i.path.join('.'),
        message: i.message,
      }));
      return next(new ApiError(400, 'VALIDATION_ERROR', 'Request validation failed', details));
    }
    req[part] = result.data;
    next();
  };
}

module.exports = { validate };
