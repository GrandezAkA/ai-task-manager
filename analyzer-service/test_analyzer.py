import unittest

from analyzer import analyze


class AnalyzeTests(unittest.TestCase):
    def test_example_from_assignment(self):
        result = analyze("Подготовить презентацию для клиента до пятницы")
        self.assertEqual(result, {"priority": "high", "category": "business"})

    def test_study_task_has_default_priority(self):
        result = analyze("Изучить React. Пройти базовый курс")
        self.assertEqual(result, {"priority": "medium", "category": "study"})

    def test_not_urgent_is_low_priority(self):
        self.assertEqual(analyze("Разобрать почту, не срочно")["priority"], "low")

    def test_unknown_text_falls_back_to_other(self):
        self.assertEqual(analyze("Qwerty")["category"], "other")

    def test_deadline_with_date_is_high(self):
        self.assertEqual(analyze("Сдать работу до 15")["priority"], "high")


if __name__ == "__main__":
    unittest.main()
