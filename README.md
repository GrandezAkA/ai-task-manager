# AI Task Manager

Менеджер задач с автоматическим анализом текста: при создании задачи отдельный Python-сервис определяет приоритет и категорию.

Проект закрывает **Уровень 1** (CRUD задач, экспорт в CSV) и **Уровень 2** (JWT-авторизация, свои задачи у каждого пользователя, Python-сервис анализа, интеграция).

## Стек

| Часть | Технологии |
|-------|------------|
| Frontend | React 18, Vite, React Router (JavaScript) |
| Backend | Node.js 18+, Express, pg, bcryptjs, jsonwebtoken |
| База данных | PostgreSQL |
| Python | Flask (сервис анализа), psycopg2 (экспорт в CSV) |

## Структура

```
database/migrations/   SQL-миграции (tasks, users, связь и анализ)
backend/               REST API на Express
analyzer-service/      Python-сервис анализа текста задач
scripts/               export_tasks.py — выгрузка задач в CSV
frontend/              React-приложение
```

## Запуск

Нужны: Node.js 18+, Python 3.10+, PostgreSQL.

### 1. База данных

```bash
createdb ai_task_manager
```

### 2. Backend

```bash
cd backend
cp .env.example .env      # укажите DATABASE_URL и свой JWT_SECRET
npm install
npm run migrate           # применяет SQL из database/migrations
npm start                 # http://localhost:4000
```

### 3. Python-сервис анализа

```bash
cd analyzer-service
python -m venv .venv
source .venv/bin/activate         # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py                     # http://localhost:5000
```

Если сервис не запущен, backend всё равно создаст задачу с приоритетом `medium` и категорией `other`, а ошибку выведет в консоль.

### 4. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev                       # http://localhost:5173
```

Откройте http://localhost:5173, зарегистрируйтесь и создайте задачу.

### 5. Экспорт задач в CSV

```bash
pip install -r scripts/requirements.txt
python scripts/export_tasks.py -o tasks.csv
```

Строка подключения берётся из `backend/.env`.

## API

Все маршруты `/tasks` требуют заголовок `Authorization: Bearer <token>` и работают только с задачами текущего пользователя.

| Метод | Путь | Описание |
|-------|------|----------|
| POST | `/auth/register` | `{ "email", "password" }` → `{ token, user }` |
| POST | `/auth/login` | `{ "email", "password" }` → `{ token, user }` |
| GET | `/tasks` | список своих задач |
| POST | `/tasks` | `{ "title", "description" }`, приоритет и категория определяются автоматически |
| PUT | `/tasks/:id` | `{ "status": "new" \| "in_progress" \| "done" }` |
| DELETE | `/tasks/:id` | удаление задачи |

Python-сервис: `POST /analyze` с телом `{ "text": "..." }` возвращает `{ "priority": "low|medium|high", "category": "business|development|study|personal|other" }`.

Пример:

```bash
curl -X POST http://localhost:5000/analyze \
  -H "Content-Type: application/json" \
  -d '{"text": "Подготовить презентацию для клиента до пятницы"}'
# {"category":"business","priority":"high"}
```

## Тесты

```bash
cd analyzer-service
python -m unittest -v
```

## Как работает анализ

Сервис приводит текст к нижнему регистру и ищет ключевые слова. Приоритет `high` ставят слова вроде «срочно», «дедлайн», «клиент» и формулировки «до пятницы» / «до 15»; `low` — «не срочно», «при возможности»; иначе `medium`. Категория определяется по числу совпавших ключевых слов; если совпадений нет, это `other`. Правила лежат в `analyzer-service/analyzer.py`.
