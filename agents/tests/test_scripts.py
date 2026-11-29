# agents/tests/test_scripts.py
"""Tests for small helpers in the pipeline and maintenance scripts (stdlib unittest)."""
import sys
import unittest
from pathlib import Path

AGENTS = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(AGENTS / "scripts"))

from missing_companies_report import guess_company  # noqa: E402


class GuessCompanyTest(unittest.TestCase):
    def test_company_led_headlines(self):
        self.assertEqual(guess_company("ESTEK Automation Unveils RM20 Million Manufacturing Facility"), "ESTEK Automation")
        self.assertEqual(guess_company("MKS Celebrates Opening of Supercenter Factory In Malaysia"), "MKS")

    def test_agency_and_event_headlines_are_skipped(self):
        self.assertIsNone(guess_company("MIDA Charts Next Phase for Malaysia's Data Centre Sector"))
        self.assertIsNone(guess_company("SEMICON Southeast Asia 2026 Officially Launches"))
        self.assertIsNone(guess_company("MIDA-GreatASIC Value Chain Programme Strengthens Ecosystem"))
        self.assertIsNone(guess_company("Malaysia Remains an Attractive Location"))


class CleanCapabilitiesTest(unittest.TestCase):
    def test_normalises_tags(self):
        sys.path.insert(0, str(AGENTS))
        from automated_pipeline import clean_capabilities

        self.assertEqual(clean_capabilities(["IC_DESIGN", "ASIC", "RTL verification", "rtl-verification", "flip_chip"]),
                         ["asic", "rtl-verification", "flip-chip"])


class EntityLabelTest(unittest.TestCase):
    def test_label_only_with_resolved_site(self):
        sys.path.insert(0, str(AGENTS))
        from automated_pipeline import FALLBACK_ENTITY, entity_for
        from nss_pipeline.gazetteer import Match

        self.assertEqual(entity_for(Match("Ferrotec Kulim", "ferrotec-kulim")), ("ferrotec-kulim", "Ferrotec Kulim"))
        self.assertEqual(entity_for(Match("Hong Leong Group", None)), (None, FALLBACK_ENTITY))
        self.assertEqual(entity_for(None), (None, FALLBACK_ENTITY))


class CountryScopeTest(unittest.TestCase):
    def test_news_gazetteer_is_malaysia_only(self):
        import json
        import tempfile

        sys.path.insert(0, str(AGENTS))
        from automated_pipeline import LocalStore

        with tempfile.TemporaryDirectory() as tmp:
            rows = [{"slug": "micron-penang", "country": "MY", "name": "Micron Penang", "state": "Penang"},
                    {"slug": "micron-sg", "country": "SG", "name": "Micron Singapore", "state": "Singapore"},
                    {"slug": "legacy-row", "name": "Old Row", "state": "Kedah"}]  # no country = Malaysia
            Path(tmp, "facilities.json").write_text(json.dumps(rows))
            Path(tmp, "nss_news.json").write_text("[]")
            slugs = {f.slug for f in LocalStore(Path(tmp), dry_run=True).facilities()}
        self.assertEqual(slugs, {"micron-penang", "legacy-row"})


if __name__ == "__main__":
    unittest.main()
