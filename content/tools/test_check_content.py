"""Tests for the fact checker. Run: python3 -m unittest discover content/tools"""
import json
import tempfile
import unittest
from pathlib import Path

import check_content as cc

GOOD = {"status": "CURRENT", "as_of": "2026-11-01", "source": "x"}


def make(tmp, bands=None, credits=None, questions=None, locked=None, sites=None):
    root = Path(tmp)
    if sites is not None:
        (root / "sites.json").write_text(json.dumps(sites))
    (root / "bands.json").write_text(json.dumps(bands or {"bands": [dict(id="B2", **GOOD), dict(id="B9", status="UNVERIFIED", as_of="2026-11-01", source="x")]}))
    if credits is not None:
        (root / "photos").mkdir()
        import yaml
        (root / "photos" / "credits.yaml").write_text(yaml.safe_dump(credits))
    if questions is not None:
        (root / "lessons" / "unit-01").mkdir(parents=True)
        import yaml
        (root / "lessons" / "unit-01" / "a.yaml").write_text(yaml.safe_dump({"questions": questions}))
    if locked is not None:
        (root / "question-ids.json").write_text(json.dumps({"ids": locked}))
    return root


class Changes(unittest.TestCase):
    def test_changes(self):
        good = {"id": "c1", "date": "2026-11-05", "title": "t", "text": "x", "source": "s", "questions": ["q1"]}
        for change, bad in ((good, None), ({**good, "source": ""}, "source missing"), ({**good, "date": "soon"}, "not YYYY-MM-DD"),
                            ({**good, "questions": ["nope"]}, "does not exist")):
            errors = []
            cc.check_changes({"changes": [change]}, {"q1"}, errors)
            self.assertEqual(any(bad in e for e in errors) if bad else errors, True if bad else [])
        errors = []
        cc.check_changes({"changes": [good, good]}, {"q1"}, errors)
        self.assertTrue(any("duplicate" in e for e in errors))


class Checker(unittest.TestCase):
    def check(self, **kw):
        with tempfile.TemporaryDirectory() as t:
            return cc.run(make(t, **kw))

    def test_real_content_passes(self):
        self.assertEqual(cc.run(Path(__file__).resolve().parent.parent), [])

    def test_fact_without_source_fails(self):
        e = self.check(bands={"bands": [{"id": "B1", "status": "CURRENT", "as_of": "2026-11-01"}]})
        self.assertTrue(any("source missing" in x for x in e))

    def test_fact_without_status_or_bad_date_fails(self):
        e = self.check(bands={"bands": [{"id": "B1", "source": "s", "as_of": "soon"}]})
        self.assertEqual(len(e), 2)

    def test_frequency_range_needs_source_and_is_referable(self):
        e = self.check(bands={"bands": [], "frequency_ranges": [{"id": "FR1", "status": "CURRENT", "as_of": "2026-11-01"}]})
        self.assertTrue(any("frequency_range FR1" in x and "source missing" in x for x in e))
        bands = {"bands": [], "frequency_ranges": [dict(id="FR1", **GOOD)]}
        with tempfile.TemporaryDirectory() as t:
            idx = cc.fact_index(bands, [])
        self.assertIn("range:FR1", idx)

    def site(self, **kw):
        row = dict(id="type:x", kind="type", grade="C", text="A thing that looks odd.", **GOOD)
        row.update(kw)
        return {"sites": [row]}

    def test_good_site_row_passes_and_is_referable(self):
        self.assertEqual(self.check(sites=self.site(), questions=[{"id": "q1", "facts": ["site:type:x"]}]), [])

    def test_site_row_needs_source_grade_and_text(self):
        e = self.check(sites=self.site(source="", grade="Z", text=""))
        self.assertTrue(any("source missing" in x for x in e))
        self.assertTrue(any("grade must be" in x for x in e))
        self.assertTrue(any("text missing" in x for x in e))

    def test_grade_c_site_row_may_not_carry_numbers(self):
        e = self.check(sites=self.site(text="About 120 m tall."))
        self.assertTrue(any("may not carry numbers" in x for x in e))
        self.assertEqual(self.check(sites=self.site(grade="A", text="Over 200 ft needs a registration.")), [])

    def test_site_row_with_phone_number_fails(self):
        e = self.check(sites=self.site(grade="A", text="Call 877-282-7483 for problems."))
        self.assertTrue(any("phone number" in x for x in e))

    def test_unverified_site_answer_fails(self):
        e = self.check(sites=self.site(status="UNVERIFIED"), questions=[{"id": "q1", "facts": ["site:type:x"]}])
        self.assertTrue(any("UNVERIFIED" in x for x in e))

    def test_unverified_answer_fails(self):
        e = self.check(questions=[{"id": "q1", "facts": ["band:B9"]}])
        self.assertTrue(any("UNVERIFIED" in x for x in e))

    def test_good_question_passes(self):
        self.assertEqual(self.check(questions=[{"id": "q1", "facts": ["band:B2"]}]), [])

    def test_unknown_fact_fails(self):
        e = self.check(questions=[{"id": "q1", "facts": ["band:B99"]}])
        self.assertTrue(any("does not exist" in x for x in e))

    def test_historical_needs_label(self):
        b = {"bands": [{"id": "B1", "status": "HISTORICAL", "as_of": "2026-11-01", "source": "s"}]}
        self.assertTrue(self.check(bands=b, questions=[{"id": "q1", "facts": ["band:B1"]}]))
        self.assertEqual(self.check(bands=b, questions=[{"id": "q1", "facts": ["band:B1"], "label": "history"}]), [])

    def test_bad_licence_fails(self):
        p = [{"id": "p1", "file": "a.webp", "source_url": "u", "author": "me", "licence": "CC BY-NC", "date_checked": "2026-11-01"}]
        e = self.check(credits=p)
        self.assertTrue(any("not allowed" in x for x in e))

    def test_good_photo_passes_and_ai_identify_fails(self):
        p = {"id": "p1", "file": "a.webp", "source_url": "u", "author": "me", "licence": "CC BY-SA", "date_checked": "2026-11-01"}
        self.assertEqual(self.check(credits=[p]), [])
        e = self.check(credits=[dict(p, ai_generated=True)], questions=[{"id": "q1", "facts": ["band:B2"], "photo": "p1", "kind": "identify"}])
        self.assertTrue(any("AI-made" in x for x in e))

    def test_ai_made_photo_fails_in_picture_questions(self):
        p = {"id": "p1", "file": "a.webp", "source_url": "u", "author": "me", "licence": "CC0", "date_checked": "2026-11-01", "ai_made": True}
        for kind in ("photo-choice", "tap-clue"):
            e = self.check(credits=[p], questions=[{"id": "q1", "facts": ["band:B2"], "photo": "p1", "kind": kind}])
            self.assertTrue(any("AI-made" in x for x in e), kind)

    def test_missing_locked_id_fails(self):
        e = self.check(questions=[{"id": "q2", "facts": ["band:B2"]}], locked=["q1"])
        self.assertTrue(any("locked" in x for x in e))

    def test_duplicate_id_fails(self):
        e = self.check(questions=[{"id": "q1", "facts": ["band:B2"]}, {"id": "q1", "facts": ["band:B2"]}])
        self.assertTrue(any("duplicate" in x for x in e))


class CodesAndIcons(unittest.TestCase):
    def test_code_fact_is_referable_and_needs_source(self):
        bands = {"bands": [], "carrier_codes": [dict(id="310-260", **GOOD)]}
        errs = []
        self.assertIn("code:310-260", cc.fact_index(bands, errs))
        self.assertEqual(errs, [])
        e = []
        cc.fact_index({"carrier_codes": [{"id": "310-260", "status": "CURRENT", "as_of": "2026-11-01"}]}, e)
        self.assertTrue(any("carrier_code 310-260" in x and "source missing" in x for x in e))

    def test_bad_code_id_fails(self):
        e = []
        cc.fact_index({"carrier_codes": [dict(id="3105", **GOOD)]}, e)
        self.assertTrue(any("must look like 310-260" in x for x in e))

    def test_unverified_code_blocks_a_question(self):
        bands = {"bands": [], "carrier_codes": [dict(id="310-004", status="UNVERIFIED", as_of="2026-11-01", source="x")]}
        q = [dict(id="u1", facts=["code:310-004"])]
        with tempfile.TemporaryDirectory() as t:
            e = cc.run(make(t, bands=bands, questions=q))
        self.assertTrue(any("UNVERIFIED fact code:310-004" in x for x in e))

    def test_good_code_allows_a_question(self):
        bands = {"bands": [], "carrier_codes": [dict(id="310-260", **GOOD)]}
        q = [dict(id="u1", facts=["code:310-260"])]
        with tempfile.TemporaryDirectory() as t:
            self.assertEqual(cc.run(make(t, bands=bands, questions=q)), [])

    def test_icon_only_on_current_rows(self):
        row = dict(tech="NR", band="n77", carrier_id="att", icon="5G+")
        e = []
        cc.fact_index({"carrier_use": [dict(row, **GOOD)]}, e)
        self.assertEqual(e, [])
        e = []
        cc.fact_index({"carrier_use": [dict(row, status="UNVERIFIED", as_of="2026-11-01", source="x")]}, e)
        self.assertTrue(any("icon" in x for x in e))


class HardwareAndCellIds(unittest.TestCase):
    ROOT = Path(__file__).resolve().parent.parent

    def kb(self, key, **kw):
        row = dict(id="form:x", kind="form", grade="W", text="A plain box.", **GOOD)
        row.update(kw)
        return [row]

    def errs(self, rows, kinds=None, prefix="hardware"):
        e = []
        cc.check_kb(rows, "hardware", prefix, kinds or cc.HARDWARE_KINDS, e)
        return e

    def test_good_row_passes_and_is_referable(self):
        e = []
        idx = cc.check_kb(self.kb("h"), "hardware", "hardware", cc.HARDWARE_KINDS, e)
        self.assertEqual(e, [])
        self.assertIn("hardware:form:x", idx)

    def test_missing_source_bad_grade_and_bad_kind_fail(self):
        self.assertTrue(any("source missing" in x for x in self.errs(self.kb("h", source=""))))
        self.assertTrue(any("grade must be" in x for x in self.errs(self.kb("h", grade="Z"))))
        self.assertTrue(any("kind must be" in x for x in self.errs(self.kb("h", kind="bogus"))))

    def test_inference_row_must_hedge(self):
        self.assertTrue(any("must say" in x for x in self.errs(self.kb("h", grade="inference", text="It is exactly so."))))
        self.assertEqual(self.errs(self.kb("h", grade="inference", text="It is usually so.")), [])

    def test_forum_row_must_be_never_quizzed(self):
        row = self.kb("h", grade="C", text="A community pattern, may have changed.")
        self.assertTrue(any("quiz: false" in x for x in self.errs(row)))
        self.assertEqual(self.errs([dict(row[0], quiz=False)]), [])

    def test_quiz_false_row_blocks_a_question(self):
        row = dict(id="weight:x", kind="weight", grade="T", text="Roughly 12 kg.", quiz=False, **GOOD)
        with tempfile.TemporaryDirectory() as t:
            root = make(t, questions=[dict(id="u1", facts=["hardware:weight:x"])])
            (root / "hardware.json").write_text(json.dumps({"hardware": [row]}))
            e = cc.run(root)
        self.assertTrue(any("taught only" in x for x in e))

    def test_learn_card_may_list_a_taught_only_fact(self):
        row = dict(id="weight:x", kind="weight", grade="T", text="Roughly 12 kg.", quiz=False, **GOOD)
        with tempfile.TemporaryDirectory() as t:
            root = make(t, questions=[dict(id="u1", kind="learn", facts=["hardware:weight:x"])])
            (root / "hardware.json").write_text(json.dumps({"hardware": [row]}))
            e = cc.run(root)
        self.assertFalse(any("taught only" in x for x in e))

    def test_spectrum_change_needs_a_unique_short_name(self):
        base = dict(date="2026-01", bands="B71", **{"from": "A", "to": "B"}, **GOOD)
        errs = []
        cc.fact_index({"spectrum_changes": [dict(base), dict(base, id="Bad Name")]}, errs)
        self.assertEqual(sum("short name id" in x for x in errs), 2)
        errs = []
        cc.fact_index({"spectrum_changes": [dict(base, id="a-b"), dict(base, id="a-b")]}, errs)
        self.assertTrue(any("used twice" in x for x in errs))

    def test_unverified_cell_id_row_blocks_a_question(self):
        row = dict(id="nr:pci", kind="nr", grade="gap", text="PCI is 0 to 1007.", status="UNVERIFIED", as_of="2026-11-01", source="x")
        with tempfile.TemporaryDirectory() as t:
            root = make(t, questions=[dict(id="u1", facts=["cellid:nr:pci"])])
            (root / "cell-ids.json").write_text(json.dumps({"cell_ids": [row]}))
            e = cc.run(root)
        self.assertTrue(any("UNVERIFIED fact cellid:nr:pci" in x for x in e))

    # ---- cross-checks against the real files ----
    def load(self, name):
        return json.loads((self.ROOT / name).read_text(encoding="utf-8"))

    def test_earfcn_ranges_match_bands_file(self):
        bands = {b["id"]: b for b in self.load("bands.json")["bands"]}
        rows = [r for r in self.load("cell-ids.json")["cell_ids"] if r["id"].startswith("lte:earfcn-b")]
        self.assertEqual(len(rows), 13)   # B12, B13, B66, B71 and (T07) B2, B4, B5, B14, B17, B25, B30, B41, B48
        for r in rows:
            v = r["values"]
            b = bands[v["band"]]
            channels = v["n_high"] - v["n_low"] + 1
            self.assertAlmostEqual(channels * 0.1, b["dl_high_mhz"] - b["dl_low_mhz"], places=6, msg=r["id"])
            self.assertIn(f"{b['dl_low_mhz']:g} to {b['dl_high_mhz']:g} MHz", r["text"], r["id"])
            self.assertEqual(r["status"], "CURRENT", r["id"])
            self.assertIn(f"{v['n_low']} to {v['n_high']}", r["text"], r["id"])

    def test_panel_band_letters_match_bands_file(self):
        bands = {b["id"]: b for b in self.load("bands.json")["bands"]}
        text = next(r for r in self.load("hardware.json")["hardware"] if r["id"] == "ports:panel-length")["text"]
        self.assertIn("698 to 896 MHz", text)
        self.assertIn("1710 to 2180 MHz", text)
        for b in ("B5", "B12", "B13"):
            self.assertTrue(698 <= bands[b]["dl_low_mhz"] and bands[b]["dl_high_mhz"] <= 896, b)
        for b in ("B2", "B4"):
            self.assertTrue(1710 <= bands[b]["dl_low_mhz"] and bands[b]["dl_high_mhz"] <= 2180, b)

    def test_worked_arithmetic(self):
        v = next(r for r in self.load("cell-ids.json")["cell_ids"] if r["id"] == "lte:eci")["values"]
        self.assertEqual(v["eci_bits"], v["enb_bits"] + v["cell_bits"])
        self.assertEqual(2 ** v["cell_bits"], v["multiplier"])
        self.assertEqual(102006 * v["multiplier"] + 2, 26113538)       # the research's worked example
        self.assertEqual(divmod(26113538, v["multiplier"]), (102006, 2))
        n = next(r for r in self.load("cell-ids.json")["cell_ids"] if r["id"] == "nr:nci")["values"]
        nci = 102006 * 2 ** (n["nci_bits"] - 24) + 5                   # a 24-bit gNB ID
        self.assertEqual(divmod(nci, 2 ** (n["nci_bits"] - 24)), (102006, 5))
        self.assertNotEqual(nci >> (n["nci_bits"] - 22), nci >> (n["nci_bits"] - 24))   # the length matters
        b66 = next(r for r in self.load("cell-ids.json")["cell_ids"] if r["id"] == "lte:earfcn-b66")["values"]
        self.assertAlmostEqual(2110 + 0.1 * (66786 - b66["n_low"]), 2145.0)  # the research's worked example

    def test_uncertain_rows_are_marked(self):
        rows = {r["id"]: r for r in self.load("cell-ids.json")["cell_ids"]}
        self.assertNotIn("lte:earfcn-other", rows)    # T07 filled it in with nine real rows
        self.assertEqual(rows["nr:pci"]["status"], "CURRENT")   # T07 checked it in TS 38.211
        hw = {r["id"]: r for r in self.load("hardware.json")["hardware"]}
        self.assertEqual(hw["model:samsung-suffix"]["status"], "UNVERIFIED")
        self.assertIs(hw["weight:massive-mimo"].get("quiz"), False)
        for r in list(rows.values()):
            if r["grade"] == "C":
                self.assertIs(r.get("quiz"), False, r["id"])


class FieldTrip(unittest.TestCase):
    def test_must_be_unverified(self):
        row = dict(id="trip:a", lat=1.0, lon=2.0, coord_precision="rough", status="CURRENT", as_of="2026-06-23", source="x")
        errors = []
        cc.check_field_trip({"sites": [row]}, errors)
        self.assertTrue(any("UNVERIFIED" in e for e in errors))
        errors = []
        cc.check_field_trip({"sites": [dict(row, status="UNVERIFIED")]}, errors)
        self.assertEqual(errors, [])

    def test_needs_source_and_unique_id(self):
        row = dict(id="trip:a", lat=1.0, lon=2.0, coord_precision="rough", status="UNVERIFIED", as_of="2026-06-23", source="")
        errors = []
        cc.check_field_trip({"sites": [row, dict(row, source="y")]}, errors)
        self.assertTrue(any("source missing" in e for e in errors))
        self.assertTrue(any("unique" in e for e in errors))


if __name__ == "__main__":
    unittest.main()

class MadeUpNumbers(unittest.TestCase):
    """Unit 9 drill numbers are typed in the lessons, so the checker recomputes every one (decision G4)."""
    ROOT = Path(__file__).resolve().parent.parent

    def test_calc_examples(self):
        self.assertEqual(cc.calc_value({"eci": [102006, 2]}), 26113538)   # the research's worked example
        self.assertEqual(cc.calc_value({"enb": [26113538]}), 102006)
        self.assertEqual(cc.calc_value({"cell": [26113538]}), 2)
        self.assertEqual(cc.calc_value({"gnb": [417816578, 24]}), 102006)
        self.assertEqual(cc.calc_value({"mhz_b66": [66786]}), 2145)       # the research's worked B66 example
        self.assertEqual(cc.calc_value({"count": [3, 4]}), 12)
        self.assertIsNone(cc.calc_value({"eci": [1, 300]}))               # a cell number must fit in 8 bits
        self.assertIsNone(cc.calc_value({"gnb": [5, 40]}))                # gNB bits are 22 to 32
        self.assertIsNone(cc.calc_value({"bogus": [1]}))

    def test_wrong_answer_and_missing_calc_fail(self):
        q = dict(id="u9-x", kind="number", facts=["band:B2"], answer=13, calc={"count": [3, 4]})
        with tempfile.TemporaryDirectory() as t:
            e = cc.run(make(t, questions=[q]))
        self.assertTrue(any("does not match the calc" in x for x in e))
        q2 = dict(id="u9-y", kind="number", facts=["band:B2"], answer=12)
        with tempfile.TemporaryDirectory() as t:
            e = cc.run(make(t, questions=[q2]))
        self.assertTrue(any("needs a calc" in x for x in e))
        q3 = dict(q, answer=12)
        with tempfile.TemporaryDirectory() as t:
            self.assertFalse(any("calc" in x for x in cc.run(make(t, questions=[q3]))))

    def test_unit9_channel_numbers_land_in_the_right_band(self):
        import re, yaml
        ranges = {r["values"]["band"]: (r["values"]["n_low"], r["values"]["n_high"])
                  for r in json.loads((self.ROOT / "cell-ids.json").read_text())["cell_ids"] if r["id"].startswith("lte:earfcn-b") and "values" in r}
        seen = 0
        for f in sorted((self.ROOT / "lessons" / "unit-09").glob("*.yaml")):
            for q in yaml.safe_load(f.read_text())["questions"]:
                m = re.search(r"channel number (\d+)\. Which band|Channel (\d+) (?:is in which band|falls in)", q.get("prompt", ""))
                if q.get("kind") == "choice" and m:
                    n = int(m.group(1) or m.group(2))
                    right = q["choices"][q["answer"]]
                    self.assertIn(right, ranges, q["id"])
                    lo, hi = ranges[right]
                    self.assertTrue(lo <= n <= hi, f"{q['id']}: {n} is not in {right}")
                    seen += 1
        self.assertGreaterEqual(seen, 6)


class CarrierPagesT47(unittest.TestCase):
    """T47 (2026-12-05): carrier rows made CURRENT from the carriers' own pages, and the ones left UNVERIFIED on purpose."""
    ROOT = Path(__file__).resolve().parents[2]

    def rows(self):
        d = json.loads((self.ROOT / "content/bands.json").read_text(encoding="utf-8"))
        return {(u["band"], u["carrier_id"]): u for u in d["carrier_use"]}

    def test_rows_the_pages_name_are_current_with_a_page_as_source(self):
        r = self.rows()
        for key, word in [(("B13", "verizon"), "verizon.com"), (("B5", "verizon"), "verizon.com"), (("n5", "verizon"), "verizon.com"),
                          (("B12", "tmobile"), "t-mobile.com"), (("n25", "tmobile"), "t-mobile.com"), (("B5", "tmobile"), "t-mobile.com"),
                          (("B14", "att"), "firstnet.com"), (("B12", "att"), "att.com"), (("n260", "att"), "att.com")]:
            self.assertEqual(r[key]["status"], "CURRENT", key)
            self.assertIn(word, r[key]["source"], key)
            self.assertEqual(r[key]["as_of"], "2026-12-05", key)

    def test_bands_the_pages_do_not_name_stay_unverified(self):
        r = self.rows()
        for key in [("B4", "verizon"), ("B17", "att"), ("B66", "att"), ("B5", "att"), ("B30", "att"), ("B17", "tmobile"), ("B25", "tmobile"), ("n66", "tmobile")]:
            if key in r:
                self.assertEqual(r[key]["status"], "UNVERIFIED", key)

    def test_nothing_else_in_the_file_was_touched(self):
        r = self.rows()
        self.assertEqual(sum(u["status"] != "UNVERIFIED" for u in r.values()), 38)


class OfficialBands(unittest.TestCase):
    """T07 (2026-12-05): our band facts against the official 3GPP tables (see check_bands_3gpp.py)."""
    ROOT = Path(__file__).resolve().parents[2]

    def files(self):
        import check_bands_3gpp as cb
        j = lambda p: json.loads((self.ROOT / p).read_text(encoding="utf-8"))
        return cb, j("docs/research/notes/3gpp_official_bands.json"), j("content/bands.json"), j("content/cell-ids.json")

    def test_every_band_matches_the_official_tables(self):
        cb, official, bands, ids = self.files()
        self.assertEqual(cb.compare(official, bands, ids), [])
        self.assertEqual(len(bands["bands"]), 83)

    def test_known_official_numbers(self):
        _, official, _, _ = self.files()
        b = official["bands"]
        self.assertEqual(b["B71"]["dl"], [617.0, 652.0])          # 600 MHz
        self.assertEqual(b["n71"]["ul"], [663.0, 698.0])
        self.assertEqual(b["n77"]["dl"], [3300.0, 4200.0])
        self.assertEqual(b["n41"]["duplex"], "TDD")
        self.assertIsNone(b["B29"]["ul"])                         # downlink only
        self.assertEqual(b["B13"]["ul"][0] > b["B13"]["dl"][0], True)   # upside down: uplink above downlink
        self.assertEqual(official["frequency_ranges"], {"FR1": [410.0, 7125.0], "FR2-1": [24250.0, 52600.0], "FR2-2": [52600.0, 71000.0]})
        self.assertEqual(official["identity_facts"]["nr_pci_count"]["value"], 1008)
        self.assertEqual(official["identity_facts"]["lte_pci_count"]["value"], 504)
        self.assertIn("3450-3550 MHz and 3700-3980 MHz", official["notes"]["n77"])

    def test_a_wrong_number_is_caught(self):
        cb, official, bands, ids = self.files()
        bad = json.loads(json.dumps(bands))
        next(x for x in bad["bands"] if x["id"] == "B71")["dl_low_mhz"] = 616.0
        problems = cb.compare(official, bad, ids)
        self.assertTrue(any(p.startswith("B71: downlink") for p in problems), problems)
        bad = json.loads(json.dumps(ids))
        next(r for r in bad["cell_ids"] if r["id"] == "lte:earfcn-b12")["values"]["n_high"] = 5180
        self.assertTrue(any("lte:earfcn-b12" in p for p in cb.compare(official, bands, bad)))
        bad = json.loads(json.dumps(ids))
        next(r for r in bad["cell_ids"] if r["id"] == "nr:pci")["values"]["pci_high"] = 1008
        self.assertTrue(any(p.startswith("nr:pci") for p in cb.compare(official, bands, bad)))

    def test_band_rows_say_how_they_were_checked(self):
        _, official, bands, _ = self.files()
        for b in bands["bands"]:
            self.assertEqual(b["as_of"], official["checked_on"], b["id"])
            self.assertTrue(b["verification"].startswith("checked against 3GPP TS "), b["id"])
            self.assertIn("etsi.org", b["source"], b["id"])
            self.assertTrue(b["wikipedia_check"], b["id"])
        n77 = next(b for b in bands["bands"] if b["id"] == "n77")
        self.assertIn("restricted to 3450-3550 MHz and 3700-3980 MHz", n77["official_notes"])
        self.assertEqual({r["id"] for r in bands["frequency_ranges"]}, {"FR1", "FR2", "FR2-1", "FR2-2"})


class NewFactDrills(unittest.TestCase):
    """T82 (2026-12-05): the made-up drill numbers in the new lesson questions must agree with the checked data."""
    CONTENT = Path(__file__).resolve().parents[1]

    def setUp(self):
        j = lambda n: json.loads((self.CONTENT / n).read_text(encoding="utf-8"))
        self.bands, self.cellids = j("bands.json"), j("cell-ids.json")
        self.band = {b["id"]: b for b in self.bands["bands"]}
        self.ranges = {r["id"]: r for r in self.bands["frequency_ranges"]}
        self.earfcn = {r["values"]["band"]: (r["values"]["n_low"], r["values"]["n_high"])
                       for r in self.cellids["cell_ids"] if r["id"].startswith("lte:earfcn-b") and "values" in r}
        self.q = {q["id"]: q for _, q in cc.collect_questions(self.CONTENT)}

    def test_every_channel_drill_names_the_band_that_holds_the_number(self):
        import re
        seen = 0
        for qid, q in self.q.items():
            m = re.search(r"channel(?: number)? (\d+)\. Which band is that", q.get("prompt", ""))
            if not m:
                continue
            n = int(m.group(1))
            inside = [c for c in q["choices"] if c in self.earfcn and self.earfcn[c][0] <= n <= self.earfcn[c][1]]
            self.assertEqual(inside, [q["choices"][q["answer"]]], f"{qid}: channel {n} must sit in exactly the answer band")
            seen += 1
        self.assertGreaterEqual(seen, 20)   # the 12 old drills plus the T82 ones

    def test_the_new_channel_ranges_are_all_asked_somewhere(self):
        asked = set()
        for q in self.q.values():
            for f in q.get("facts", []):
                if f.startswith("cellid:lte:earfcn-b") and q["kind"] == "choice":
                    asked.add(f.split("-")[-1].upper())
        self.assertTrue({"B2", "B4", "B5", "B14", "B17", "B25", "B30", "B41", "B48"} <= asked, asked)

    def test_n77_us_limit_numbers_match_the_official_note(self):
        import re
        n77 = self.band["n77"]
        note = re.search(r"restricted to (\d+)-(\d+) MHz and (\d+)-(\d+) MHz", n77["official_notes"])
        v = n77["values"]
        self.assertEqual([v["us_low1_mhz"], v["us_high1_mhz"], v["us_low2_mhz"], v["us_high2_mhz"]], [int(x) for x in note.groups()])

    def test_the_n77_gap_question_is_right(self):
        v = self.band["n77"]["values"]
        self.assertTrue(v["us_high1_mhz"] < 3600 < v["us_low2_mhz"])                       # 3600 is in the gap
        self.assertEqual((v["us_high1_mhz"], v["us_low2_mhz"]), (self.band["B48"]["dl_low_mhz"], self.band["B48"]["dl_high_mhz"]))
        q = self.q["u3-mid-n77us-01"]
        self.assertTrue(q["choices"][q["answer"]].startswith("No"))

    def test_the_fr2_question_is_right(self):
        self.assertLess(self.band["n260"]["dl_high_mhz"], self.ranges["FR2-1"]["high_mhz"])
        self.assertEqual(self.ranges["FR2-1"]["high_mhz"], self.ranges["FR2-2"]["low_mhz"])
        q = self.q["u1-fr-split-01"]
        self.assertEqual(q["choices"][q["answer"]], "FR2-1")

    def test_the_pci_question_is_right(self):
        lte = next(r for r in self.cellids["cell_ids"] if r["id"] == "lte:pci")["values"]
        nr = next(r for r in self.cellids["cell_ids"] if r["id"] == "nr:pci")["values"]
        self.assertTrue(lte["pci_high"] < 800 <= nr["pci_high"])
        self.assertTrue(self.q["u9-scr-pci-02"]["choices"][self.q["u9-scr-pci-02"]["answer"]].startswith("No"))
        self.assertEqual(self.q["u9-scr-pci-03"]["answer_from"], "cellid:nr:pci.pci_high")
