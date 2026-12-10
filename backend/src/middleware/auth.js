const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config');
const HttpError = require('../utils/httpError');

const authenticate = (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new HttpError(401, 'Требуется авторизация'));
  }

  try {
    const payload = jwt.verify(token, jwtSecret);
    req.user = { id: payload.sub };
    return next();
  } catch (err) {
    return next(new HttpError(401, 'Недействительный или просроченный токен'));
  }
};

module.exports = authenticate;
