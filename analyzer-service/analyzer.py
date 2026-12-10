"""Анализ текста задачи на основе ключевых слов."""

import re

LOW_MARKERS = (
    "не срочно",
    "когда-нибудь",
    "на досуге",
    "при возможности",
    "необязательно",
    "если будет время",
)

HIGH_MARKERS = (
    "срочн",
    "дедлайн",
    "горит",
    "немедленно",
    "критич",
    "важн",
    "сегодня",
    "завтра",
    "asap",
    "urgent",
    "deadline",
    "клиент",
)

DEADLINE_PATTERN = re.compile(
    r"\bдо\s+(понедельника|вторника|среды|четверга|пятницы|субботы|воскресенья|\d{1,2}\b)"
)

CATEGORY_KEYWORDS = {
    "business": (
        "клиент", "презентац", "договор", "контракт", "отчёт", "отчет", "встреч",
        "совещан", "бюджет", "заказчик", "продаж", "коммерческ", "переговор", "партнёр", "партнер",
    ),
    "development": (
        "код", "баг", "разработ", "реализовать", "api", "deploy", "деплой",
        "рефакторинг", "коммит", "сервер", "база данных", "тест", "git", "программ",
    ),
    "study": (
        "изучить", "курс", "лекци", "экзамен", "учеб", "домашн", "диплом",
        "практик", "зачёт", "зачет", "выучить", "прочитать", "конспект",
    ),
    "personal": (
        "купить", "магазин", "уборк", "семь", "врач", "друз", "день рождения",
        "поездк", "спорт", "тренировк", "отпуск", "ремонт", "позвонить маме",
    ),
}

DEFAULT_CATEGORY = "other"


def detect_priority(text: str) -> str:
    if any(marker in text for marker in LOW_MARKERS):
        return "low"
    if DEADLINE_PATTERN.search(text) or any(marker in text for marker in HIGH_MARKERS):
        return "high"
    return "medium"


def detect_category(text: str) -> str:
    scores = {
        category: sum(1 for keyword in keywords if keyword in text)
        for category, keywords in CATEGORY_KEYWORDS.items()
    }
    best_category = max(scores, key=scores.get)
    return best_category if scores[best_category] > 0 else DEFAULT_CATEGORY


def analyze(text: str) -> dict:
    normalized = text.lower().strip()
    return {
        "priority": detect_priority(normalized),
        "category": detect_category(normalized),
    }
