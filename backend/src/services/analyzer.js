const { analyzerUrl } = require('../config');

const PRIORITIES = ['low', 'medium', 'high'];
const REQUEST_TIMEOUT_MS = 3000;
const FALLBACK_ANALYSIS = { priority: 'medium', category: 'other' };

async function analyzeTask(text) {
  try {
    const response = await fetch(`${analyzerUrl}/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      throw new Error(`Python-сервис ответил статусом ${response.status}`);
    }

    const { priority, category } = await response.json();
    if (!PRIORITIES.includes(priority) || typeof category !== 'string' || !category) {
      throw new Error('Python-сервис вернул некорректный ответ');
    }
    return { priority, category };
  } catch (err) {
    console.error(`Анализ задачи не выполнен, использованы значения по умолчанию: ${err.message}`);
    return { ...FALLBACK_ANALYSIS };
  }
}

module.exports = { analyzeTask };
