const express = require('express');
const pool = require('../db');
const authenticate = require('../middleware/auth');
const HttpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');
const { analyzeTask } = require('../services/analyzer');

const router = express.Router();

const STATUSES = ['new', 'in_progress', 'done'];
const MAX_TITLE_LENGTH = 255;
const TASK_COLUMNS = 'id, title, description, status, priority, category, created_at';

const parseTaskId = (value) => {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(400, 'Некорректный id задачи');
  }
  return id;
};

router.use(authenticate);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
      `SELECT ${TASK_COLUMNS} FROM tasks WHERE user_id = $1 ORDER BY created_at DESC, id DESC`,
      [req.user.id]
    );
    res.json(rows);
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const description =
      typeof req.body.description === 'string' ? req.body.description.trim() : '';

    if (!title) {
      throw new HttpError(400, 'Название задачи обязательно');
    }
    if (title.length > MAX_TITLE_LENGTH) {
      throw new HttpError(400, `Название не должно быть длиннее ${MAX_TITLE_LENGTH} символов`);
    }

    const { priority, category } = await analyzeTask(`${title}. ${description}`.trim());

    const { rows } = await pool.query(
      `INSERT INTO tasks (user_id, title, description, priority, category)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING ${TASK_COLUMNS}`,
      [req.user.id, title, description, priority, category]
    );
    res.status(201).json(rows[0]);
  })
);

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseTaskId(req.params.id);
    const { status } = req.body;

    if (!STATUSES.includes(status)) {
      throw new HttpError(400, `Статус должен быть одним из: ${STATUSES.join(', ')}`);
    }

    const { rows } = await pool.query(
      `UPDATE tasks SET status = $1 WHERE id = $2 AND user_id = $3 RETURNING ${TASK_COLUMNS}`,
      [status, id, req.user.id]
    );
    if (rows.length === 0) {
      throw new HttpError(404, 'Задача не найдена');
    }
    res.json(rows[0]);
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseTaskId(req.params.id);

    const { rowCount } = await pool.query(
      'DELETE FROM tasks WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );
    if (rowCount === 0) {
      throw new HttpError(404, 'Задача не найдена');
    }
    res.status(204).end();
  })
);

module.exports = router;
