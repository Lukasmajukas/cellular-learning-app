"""Reads the official 3GPP band tables (ETSI's free copies of the specs) and writes
docs/research/notes/3gpp_official_bands.json. Task T07 (2026-12-05).

How to use (from the repo root):
  1. Download the PDFs from https://www.etsi.org/deliver/etsi_ts/ (the folder names are in SPECS below) and turn each
     into text:  pdftotext -layout ts_136101v190600p.pdf ts_136101v190600p.txt
  2. python3 content/tools/extract_3gpp_official.py <folder with the .txt files>
  3. python3 content/tools/check_bands_3gpp.py     (compares the result with bands.json and cell-ids.json)

Most rows are read by the program from the printed tables. The rows the program cannot read are typed in below
(WRAPPED_LTE, SATELLITE) from the same printed tables, with the table named; check_bands_3gpp.py still compares
them with bands.json, and a unit test pins them. Nothing here comes from memory or from Wikipedia."""
import json
import re
import sys
from pathlib import Path

CHECKED_ON = "2026-12-05"
OUT = "docs/research/notes/3gpp_official_bands.json"

# spec -> (file stem, ETSI folder, version folder). The ETSI date is read from the page header of the text file.
SPECS = {
    "36.101": ("ts_136101v190600p", "136100_136199/136101/19.06.00_60", "E-UTRA UE radio transmission and reception"),
    "36.102": ("ts_136102v190500p", "136100_136199/136102/19.05.00_60", "E-UTRA satellite access, UE radio"),
    "38.101-1": ("ts_13810101v190700p", "138100_138199/13810101/19.07.00_60", "NR UE radio, range 1 (FR1)"),
    "38.101-2": ("ts_13810102v190500p", "138100_138199/13810102/19.05.00_60", "NR UE radio, range 2 (FR2)"),
    "38.101-5": ("ts_13810105v190600p", "138100_138199/13810105/19.06.00_60", "NR satellite (NTN) UE radio"),
    "36.211": ("ts_136211v190300p", "136200_136299/136211/19.03.00_60", "E-UTRA physical channels (PCI)"),
    "38.211": ("ts_138211v190500p", "138200_138299/138211/19.05.00_60", "NR physical channels (PCI)"),
    "23.003": ("ts_123003v190800p", "123000_123099/123003/19.08.00_60", "Numbering, addressing and identification (ECI, NCI)"),
    "36.413": ("ts_136413v190200p", "136400_136499/136413/19.02.00_60", "S1 application protocol (eNB ID)"),
    "38.413": ("ts_138413v190400p", "138400_138499/138413/19.04.00_60", "NG application protocol (gNB ID)"),
}

# Rows of TS 36.101 Table 5.5-1 that wrap over two lines in the printout (the program skips them): UL low/high, DL low/high.
WRAPPED_LTE = {"B9": (1749.9, 1784.9, 1844.9, 1879.9), "B11": (1427.9, 1447.9, 1475.9, 1495.9),
               "B21": (1447.9, 1462.9, 1495.9, 1510.9), "B24": (1626.5, 1660.5, 1525.0, 1559.0)}

# Satellite tables, typed from the printed tables: (spec, table, UL low, UL high, DL low, DL high, duplex), all in MHz.
SATELLITE = {
    "B256": ("36.102", "5.2-1", 1980, 2010, 2170, 2200, "FDD"), "B255": ("36.102", "5.2-1", 1626.5, 1660.5, 1525, 1559, "FDD"),
    "B254": ("36.102", "5.2-1", 1610, 1626.5, 2483.5, 2500, "FDD"), "B253": ("36.102", "5.2-1", 1668, 1675, 1518, 1525, "FDD"),
    "B252": ("36.102", "5.2-1", 2000, 2020, 2180, 2200, "FDD"), "B249": ("36.102", "5.2-1", 1616, 1626.5, 1616, 1626.5, "TDD"),
    "n256": ("38.101-5", "5.2.2-1", 1980, 2010, 2170, 2200, "FDD"), "n255": ("38.101-5", "5.2.2-1", 1626.5, 1660.5, 1525, 1559, "FDD"),
    "n254": ("38.101-5", "5.2.2-1", 1610, 1626.5, 2483.5, 2500, "FDD"), "n253": ("38.101-5", "5.2.2-1", 1668, 1675, 1518, 1525, "FDD"),
    "n252": ("38.101-5", "5.2.2-1", 2000, 2020, 2180, 2200, "FDD"), "n251": ("38.101-5", "5.2.2-1", 1626.5, 1660.5, 1518, 1559, "FDD"),
    "n250": ("38.101-5", "5.2.2-1", 1668, 1675, 1518, 1559, "FDD"),
    "n511": ("38.101-5", "5.2.3-1", 28350, 30000, 17300, 20200, "FDD"), "n510": ("38.101-5", "5.2.3-1", 27500, 28350, 17300, 20200, "FDD"),
}


def read(folder, spec):
    return (Path(folder) / (SPECS[spec][0] + ".txt")).read_text(encoding="utf-8").split("\n")


def etsi_date(lines):
    for ln in lines:
        m = re.search(r"ETSI TS [\d \-]+ V\d+\.\d+\.\d+ \((\d{4}-\d{2})\)", ln)
        if m:
            return m.group(1)
    return ""


def first_band_number(token, previous):
    """Footnote numbers are printed glued to the band number ('231' is band 23 with note 1). Bands are listed in
    increasing order, so the band is the shortest start of the token that is bigger than the previous band."""
    for k in range(1, len(token) + 1):
        if int(token[:k]) > previous:
            return int(token[:k])
    return None


def mhz(text):
    return [float(a) * (1000 if u == "GHz" else 1) for a, u in re.findall(r"(\d+(?:\.\d+)?)\s*(MHz|GHz)", text)]


def table_rows(lines, start, stop_prefix, prefix, previous=0):
    rows = {}
    for ln in lines[start:]:
        s = ln.strip()
        if s.startswith(stop_prefix):
            break
        m = re.match(r"^" + prefix + r"(\d+)(?:,\d+)*\s", s)
        if not m:
            continue
        band = first_band_number(m.group(1), previous)
        if band is None:
            continue
        previous = band
        dm = re.search(r"\b(FDD|TDD|SDL|SUL)\w*\s*$", s)
        rows[band] = {"line": s, "nums": mhz(s), "na": "N/A" in s, "duplex": dm.group(1) if dm else None}
    return rows


def split_ul_dl(row):
    nums = row["nums"]
    if row["na"]:   # 'N/A' printed before the first number = no uplink (downlink only); printed after = no downlink
        na_first = row["line"].index("N/A") < min(row["line"].index(x) for x in ("MHz", "GHz") if x in row["line"])
        return (None, nums) if na_first else (nums, None)
    return nums[:2], nums[2:]


def find(lines, text, after=0):
    for i in range(after, len(lines)):
        if text in lines[i]:
            return i
    raise SystemExit(f"not found in the spec text: {text!r}")


def main(folder):
    bands, texts = {}, {s: read(folder, s) for s in SPECS}
    # --- LTE, TS 36.101 Table 5.5-1
    t = texts["36.101"]
    rows = table_rows(t, find(t, "Table 5.5-1 E-UTRA operating bands"), "NOTE 1:", "")
    for n, r in rows.items():
        if f"B{n}" in WRAPPED_LTE or len(r["nums"]) not in (2, 4):
            continue
        ul, dl = split_ul_dl(r)
        if r["duplex"] == "TDD" and len(r["nums"]) == 4:
            ul, dl = r["nums"][:2], r["nums"][2:]
        bands[f"B{n}"] = {"spec": "36.101", "table": "5.5-1", "ul": ul, "dl": dl, "duplex": r["duplex"], "line": r["line"]}
    for b, v in WRAPPED_LTE.items():
        bands[b] = {"spec": "36.101", "table": "5.5-1", "ul": list(v[:2]), "dl": list(v[2:]), "duplex": "FDD", "line": "(wrapped row, typed from the printed table)"}
    # --- NR FR1, TS 38.101-1 Table 5.2-1
    t = texts["38.101-1"]
    for n, r in table_rows(t, find(t, "Table 5.2-1: NR operating bands in FR1"), "NOTE 1:", "n").items():
        ul, dl = split_ul_dl(r)
        bands[f"n{n}"] = {"spec": "38.101-1", "table": "5.2-1", "ul": ul, "dl": dl, "duplex": r["duplex"], "line": r["line"]}
    # --- NR FR2, TS 38.101-2 Table 5.2-1
    t = texts["38.101-2"]
    for n, r in table_rows(t, find(t, "Table 5.2-1: NR operating bands in FR2"), "NOTE 1:", "n", previous=256).items():
        ul, dl = split_ul_dl(r)
        bands[f"n{n}"] = {"spec": "38.101-2", "table": "5.2-1", "ul": ul, "dl": dl, "duplex": r["duplex"], "line": r["line"]}
    for b, (spec, table, a, c, d, e, dup) in SATELLITE.items():
        bands[b] = {"spec": spec, "table": table, "ul": [a, c], "dl": [d, e], "duplex": dup, "line": "(typed from the printed table)"}
    for b in bands.values():
        b["ul"] = [float(x) for x in b["ul"]] if b["ul"] else None
        b["dl"] = [float(x) for x in b["dl"]] if b["dl"] else None

    # --- LTE channel numbers (EARFCN), TS 36.101 Table 5.7.3-1
    t = texts["36.101"]
    start = find(t, "Table 5.7.3-1: E-UTRA channel numbers")
    earfcn, previous = {}, 0
    for ln in t[start:start + 120]:
        s = ln.strip()
        if s.startswith("NOTE 1:"):
            break
        m = re.match(r"^(\d+)\s+(\d+(?:\.\d+)?)\s+(\d+)\s+(\d+)\s*[–−-]\s*(\d+)\b", s)
        if not m:
            continue
        band = first_band_number(m.group(1), previous)
        previous = band
        earfcn[f"B{band}"] = {"fdl_low_mhz": float(m.group(2)), "noffs_dl": int(m.group(3)), "n_dl_low": int(m.group(4)), "n_dl_high": int(m.group(5))}

    # --- NR frequency ranges, TS 38.101-1 Table 5.1-1
    t = texts["38.101-1"]
    i = find(t, "Table 5.1-1: Definition of frequency ranges")
    block = " ".join(t[i:i + 8])
    fr = {k: [float(a), float(b)] for k, a, b in re.findall(r"(FR1|FR2-1|FR2-2)\s+(\d+) MHz – (\d+) MHz", block)}
    assert set(fr) == {"FR1", "FR2-1", "FR2-2"}, fr

    # --- identity facts: the sentences are looked up in the spec text, so a missing sentence stops the program
    def need(spec, needle):
        find(texts[spec], needle)
        return needle
    facts = {
        "lte_pci_count": {"spec": "36.211", "clause": "6.11", "value": 504, "proof": need("36.211", "There are 504 unique physical-layer cell identities")},
        "nr_pci_count": {"spec": "38.211", "clause": "7.4.2.1", "value": 1008, "proof": need("38.211", "There are 1008 unique physical-layer cell identities")},
        "eci_bits": {"spec": "23.003", "clause": "19.6", "value": 28, "proof": need("23.003", "The ECI shall be of fixed length of 28 bits")},
        "nci_bits": {"spec": "23.003", "clause": "19.6A", "value": 36, "proof": need("23.003", "The NCI shall be of fixed length of 36 bits")},
        "macro_enb_id_bits": {"spec": "36.413", "clause": "9.2.1.37", "value": 20, "proof": need("36.413", "Equal to the 20 leftmost bits of")},
        "home_enb_id_bits": {"spec": "36.413", "clause": "9.2.1.37", "value": 28, "proof": need("36.413", "Home eNB ID")},
        "short_macro_enb_id_bits": {"spec": "36.413", "clause": "9.2.1.37", "value": 18, "proof": need("36.413", "Equal to the 18 leftmost bits of")},
        "long_macro_enb_id_bits": {"spec": "36.413", "clause": "9.2.1.37", "value": 21, "proof": need("36.413", "Equal to the 21 leftmost bits of")},
        "gnb_id_bits_low_high": {"spec": "38.413", "clause": "9.3.1.6", "value": [22, 32], "proof": need("38.413", "(SIZE(22..32))")},
    }
    notes = {  # footnotes that carry a teachable fact for the US, copied in plain words from the printed tables
        "n77": "TS 38.101-1 Table 5.2-1 note 12: in the USA this band is restricted to 3450-3550 MHz and 3700-3980 MHz (Canada: 3450-3650 and 3650-3980 MHz).",
        "B29": "TS 36.101 Table 5.5-1 note 2: restricted to E-UTRA operation when carrier aggregation is configured (it is a downlink-only band; the table prints 'FDD', 'SDL' is the common name).",
        "B66": "TS 36.101 Table 5.5-1 note 4: the range 2180-2200 MHz of the downlink band is restricted to operation when carrier aggregation is configured.",
        "B70": "TS 36.101 Table 5.6.1-1 note 4: the 20 MHz channel is restricted to operation when carrier aggregation is configured. TS 36.101 Table 5.5-1 note 10: parts of the downlink band are restricted to carrier aggregation.",
        "B46": "TS 36.101 Table 5.5-1 note 8: an unlicensed band, restricted to licensed-assisted operation (Frame Structure Type 3).",
        "B49": "TS 36.101 Table 5.5-1 note 16: restricted to licensed-assisted operation (Frame Structure Type 3).",
        "B103": "TS 36.101 Table 5.6.1-1 note 7: this band is for standalone NB-IoT operation only; none of the standard E-UTRA channel bandwidths applies.",
        "B23": "TS 36.101 Table 5.5-1 note 1: 'Band 6, 23 is not applicable'.",
    }
    specs = {}
    for s, (stem, folder_, what) in SPECS.items():
        v = re.search(r"v(\d{2})(\d{2})(\d{2})p", stem)
        ver = ".".join(str(int(x)) for x in v.groups())
        specs[s] = {"title": what, "version": ver, "etsi_date": etsi_date(texts[s]),
                    "url": f"https://www.etsi.org/deliver/etsi_ts/{folder_}/{stem}.pdf"}
    out = {"checked_on": CHECKED_ON,
           "how": "Read from ETSI's free copies of the 3GPP specs (Release 19) by content/tools/extract_3gpp_official.py; compared with content/bands.json and content/cell-ids.json by content/tools/check_bands_3gpp.py",
           "specs": specs, "bands": dict(sorted(bands.items())), "earfcn_lte": earfcn,
           "frequency_ranges": fr, "identity_facts": facts, "notes": notes}
    Path(OUT).write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {OUT}: {len(bands)} bands, {len(earfcn)} LTE channel-number rows, {len(facts)} identity facts.")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    main(sys.argv[1])
