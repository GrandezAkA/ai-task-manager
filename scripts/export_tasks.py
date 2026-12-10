"""Выгрузка всех задач из PostgreSQL в CSV-файл."""

import argparse
import csv
import os
import sys
from pathlib import Path

import psycopg2
from dotenv import load_dotenv

COLUMNS = ("id", "user_id", "title", "description", "status", "priority", "category", "created_at")


def parse_args():
    parser = argparse.ArgumentParser(description="Экспорт задач из PostgreSQL в CSV")
    parser.add_argument("-o", "--output", default="tasks_export.csv", help="путь к CSV-файлу")
    return parser.parse_args()


def fetch_tasks(database_url):
    query = f"SELECT {', '.join(COLUMNS)} FROM tasks ORDER BY id"
    with psycopg2.connect(database_url) as connection:
        with connection.cursor() as cursor:
            cursor.execute(query)
            return cursor.fetchall()


def write_csv(path, rows):
    with open(path, "w", newline="", encoding="utf-8-sig") as file:
        writer = csv.writer(file)
        writer.writerow(COLUMNS)
        writer.writerows(rows)


def main():
    args = parse_args()
    load_dotenv(Path(__file__).resolve().parent.parent / "backend" / ".env")

    database_url = os.environ.get("DATABASE_URL")
    if not database_url:
        sys.exit("Переменная DATABASE_URL не задана (см. backend/.env)")

    try:
        rows = fetch_tasks(database_url)
    except psycopg2.Error as error:
        sys.exit(f"Ошибка подключения к базе данных: {error}")

    write_csv(args.output, rows)
    print(f"Выгружено задач: {len(rows)}. Файл: {args.output}")


if __name__ == "__main__":
    main()
