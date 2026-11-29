# agents/tests/test_gazetteer.py
"""Regression tests for the rule-based news matcher (stdlib unittest, no deps).

Run: python -m unittest discover -s agents/tests -v
Uses a small fixed facility list (not data/facilities.json) so data edits
don't break the tests. Each case pins a bug we fixed once.
"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from nss_pipeline.gazetteer import (  # noqa: E402
    Facility,
    Gazetteer,
    classify_nss_target,
    is_semiconductor_related,
    mentions_malaysia,
)

FACILITIES = [
    Facility("intel-penang-assembly-test", "Intel Penang Assembly & Test (PG1/PG2/PG7)", "Intel Corporation", "Penang",
             "Bayan Lepas Free Industrial Zone", 10000),
    Facility("intel-kulim-campus", "Intel Kulim Campus (KCK)", "Intel Corporation", "Kedah", "Kulim Hi-Tech Park", 3000),
    Facility("infineon-technologies-kulim-fab1-2", "Infineon Technologies Kulim (Fab 1 & 2)", "Infineon Technologies AG",
             "Kedah", "Kulim Hi-Tech Park", 4000),
    Facility("infineon-technologies-kulim-fab3", "Infineon Technologies Kulim (Fab 3 SiC/GaN Mega Fab)",
             "Infineon Technologies AG", "Kedah", "Kulim Hi-Tech Park", 900),
    Facility("infineon-technologies-melaka", "Infineon Technologies Melaka", "Infineon Technologies AG", "Melaka",
             "Batu Berendam FTZ", 8000),
    Facility("carsem-ipoh", "Carsem Ipoh", "Hong Leong Group", "Perak", "Jelapang", 5000),
    Facility("carsem-melaka", "Carsem Melaka", "Hong Leong Group", "Melaka", "Cheng", 2000),
    Facility("besi-apac-shah-alam", "BESI APac Shah Alam", "BE Semiconductor Industries N.V.", "Selangor", "Seksyen 26"),
    Facility("quest-global-penang", "Quest Global Penang", "Quest Global", "Penang", "Bayan Lepas"),
    Facility("applied-materials-sea-kulim", "Applied Materials SEA Kulim", "Applied Materials Inc.", "Kedah",
             "Kulim Hi-Tech Park"),
    Facility("ferrotec-kulim", "Ferrotec Kulim", "Ferrotec Holdings Corporation", "Kedah", "Kulim Hi-Tech Park"),
]


class MatchArticleTest(unittest.TestCase):
    gaz = Gazetteer(FACILITIES)

    def slug(self, title: str, body: str = "") -> str | None:
        m = self.gaz.match_article(title, body)
        return m.facility_slug if m else None

    def test_single_site_company(self):
        self.assertEqual(self.slug("Ferrotec Opens Second Kulim Plant"), "ferrotec-kulim")

    def test_location_disambiguates(self):
        self.assertEqual(self.slug("Infineon expands Melaka backend operations"), "infineon-technologies-melaka")

    def test_site_words_disambiguate(self):
        # Both Kulim fabs match the state/zone; "SiC" only appears in Fab 3's name.
        self.assertEqual(self.slug("Infineon to Build the World's Largest 200mm SiC Power Fab in Kulim, Malaysia"),
                         "infineon-technologies-kulim-fab3")

    def test_headline_company_news_goes_to_flagship(self):
        # No site named: company-level news is shown on the largest site.
        self.assertEqual(self.slug("MIDA and Intel Malaysia continue initiative in driving Industry 4.0"),
                         "intel-penang-assembly-test")

    def test_parent_only_alias_never_guesses(self):
        # "Hong Leong" is Carsem's parent, but Hong Leong Bank news is not about Carsem.
        self.assertIsNone(self.slug("Hong Leong Bank Forms Strategic Alliance with MIDA"))

    def test_body_only_mention_never_guesses(self):
        # The headline names no company; partners named in the body aren't the subject.
        self.assertIsNone(self.slug("MIDA Anchors Malaysia As A Strategic Semiconductor Partner",
                                    "Speakers included Intel and Infineon executives."))

    def test_title_beats_body(self):
        self.assertEqual(self.slug("Ferrotec breaks ground in Kedah", "Customers include Applied Materials."),
                         "ferrotec-kulim")

    def test_acronym_must_be_capitalised(self):
        self.assertEqual(self.slug("BESI opens new line in Shah Alam"), "besi-apac-shah-alam")
        self.assertIsNone(self.slug("Besi buruk: steel prices fall"))

    def test_leading_word_must_be_capitalised(self):
        self.assertEqual(self.slug("Quest Global expands Penang engineering centre"), "quest-global-penang")
        self.assertIsNone(self.slug("A quest for cheaper chips in Penang"))

    def test_unrelated_text(self):
        self.assertIsNone(self.slug("Vinda Sea Opens New Regional Hub In Malaysia"))


class FiltersTest(unittest.TestCase):
    def test_semiconductor_keywords(self):
        self.assertTrue(is_semiconductor_related("New wafer fab announced"))
        self.assertTrue(is_semiconductor_related("SiC power devices"))
        self.assertFalse(is_semiconductor_related("Blue-chip stocks rally"))
        self.assertFalse(is_semiconductor_related("sic transit gloria"))

    def test_malaysia_filter(self):
        self.assertTrue(mentions_malaysia("Plant opens in Batu Kawan"))
        self.assertFalse(mentions_malaysia("Plant opens in Arizona"))

    def test_nss_classifier(self):
        self.assertEqual(classify_nss_target("Programme to train 10,000 IC design engineers"), "TALENT_60K_ENGINEERS")
        self.assertEqual(classify_nss_target("RM6 billion packaging plant breaks ground"), "INVESTMENT_RM500B")


if __name__ == "__main__":
    unittest.main()
