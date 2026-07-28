const jwt = require('jsonwebtoken');
const { env } = require('../config/env');
const { ApiError } = require('./errorHandler');

module.exports = function auth(req, res, next) {
  const token = req.header('x-auth-token') || req.headers.authorization?.split(' ')[1];

  if (!token) {
    return next(new ApiError(401, 'NO_TOKEN', 'No token, authorization denied'));
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    req.user = decoded.user;
    next();
  } catch (err) {
    next(new ApiError(401, 'INVALID_TOKEN', 'Token is not valid'));
  }
};
