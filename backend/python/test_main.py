import unittest
import main


class TestPythonBackendFixes(unittest.TestCase):
    def test_fire_brigade_and_police_priority_weights(self):
        score_space = main.calculate_priority_score({"Fire Brigade": 1, "Car": 2}, has_emergency=True)
        score_under = main.calculate_priority_score({"Fire_Brigade": 1, "Car": 2}, has_emergency=True)
        self.assertEqual(score_space, 1404)
        self.assertEqual(score_under, 1404)

        score_police = main.calculate_priority_score({"Police": 1}, has_emergency=True)
        self.assertEqual(score_police, 1300)

    def test_fastapi_lifespan_configured(self):
        self.assertIsNotNone(main.app.router.lifespan_context)


if __name__ == "__main__":
    unittest.main()
