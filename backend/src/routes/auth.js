const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const { jwtSecret, jwtExpiresIn } = require('../config');
const HttpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;
const PG_UNIQUE_VIOLATION = '23505';

const issueToken = (user) =>
  jwt.sign({ sub: user.id }, jwtSecret, { expiresIn: jwtExpiresIn });

const readCredentials = (body) => {
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  return { email, password };
};

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const { email, password } = readCredentials(req.body);

    if (!EMAIL_PATTERN.test(email)) {
      throw new HttpError(400, 'Укажите корректный email');
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      throw new HttpError(400, `Пароль должен быть не короче ${MIN_PASSWORD_LENGTH} символов`);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    try {
      const { rows } = await pool.query(
        'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email',
        [email, passwordHash]
      );
      const user = rows[0];
      res.status(201).json({ token: issueToken(user), user });
    } catch (err) {
      if (err.code === PG_UNIQUE_VIOLATION) {
        throw new HttpError(409, 'Пользователь с таким email уже существует');
      }
      throw err;
    }
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = readCredentials(req.body);

    const { rows } = await pool.query(
      'SELECT id, email, password_hash FROM users WHERE email = $1',
      [email]
    );
    const user = rows[0];
    const isValid = user && (await bcrypt.compare(password, user.password_hash));

    if (!isValid) {
      throw new HttpError(401, 'Неверный email или пароль');
    }

    res.json({ token: issueToken(user), user: { id: user.id, email: user.email } });
  })
);

module.exports = router;
