# agents/tests/test_jobs.py
"""Jobs agent helpers: Malaysia location filter and date normalisation."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from jobs_pipeline import in_malaysia, iso_date, workday_date  # noqa: E402


class JobsHelpersTest(unittest.TestCase):
    def test_malaysian_locations(self):
        for loc in ("Bayan Lepas, Penang, Malaysia", "Malaysia, Johor", "Kulim", "Penang, MY", "MYS-Kuala Lumpur",
                    "Seremban, Negeri Sembilan, Malaysia", "Melaka"):
            self.assertTrue(in_malaysia(loc), loc)

    def test_other_locations(self):
        for loc in ("Singapore", "Austin, Texas", "2 Locations", "Hsinchu, Taiwan", ""):
            self.assertFalse(in_malaysia(loc), loc)

    def test_iso_date(self):
        self.assertEqual(iso_date("2026-11-25T08:00:00Z"), "2026-11-25")
        self.assertEqual(iso_date(1764028800000), "2025-11-25")
        self.assertIsNone(iso_date(None))
        self.assertIsNone(iso_date("Posted 3 Days Ago"))

    def test_workday_relative_dates(self):
        self.assertRegex(workday_date("Posted Today"), r"^\d{4}-\d{2}-\d{2}$")
        self.assertRegex(workday_date("Posted 3 Days Ago"), r"^\d{4}-\d{2}-\d{2}$")
        self.assertEqual(workday_date("Posted 30+ Days Ago"), "Posted 30+ Days Ago")
        self.assertIsNone(workday_date(None))


if __name__ == "__main__":
    unittest.main()
