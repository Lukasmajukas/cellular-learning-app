"""Compares our band facts with the official 3GPP tables (task T07, 2026-12-05).
Run from the repo root:  python3 content/tools/check_bands_3gpp.py
Official numbers: docs/research/notes/3gpp_official_bands.json (made by extract_3gpp_official.py from ETSI's copies of the specs).
Ours: content/bands.json and content/cell-ids.json.  Prints every difference and exits with 1 if there is one.
Run it again whenever the bands file changes, and whenever a new release of a spec comes out (re-download, re-extract)."""
import json
import sys
from pathlib import Path

OFFICIAL = "docs/research/notes/3gpp_official_bands.json"
# Names we use that the spec does not print the same way. Each is a label, not a different number.
LABELS = {"B29": ("SDL", "FDD")}   # TS 36.101 prints B29 as 'FDD' with note 2 (downlink only); 'SDL' is the common name


def load(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def same_duplex(ours, official, band):
    if LABELS.get(band) == (ours, official):
        return True
    return ours == official or ours.startswith(official + ",") or ours.startswith(official + " (")


def compare(official, bands, cellids):
    """Returns a list of plain-English problems (empty = everything matches)."""
    problems = []
    off = official["bands"]
    for b in bands["bands"]:
        bid = b["id"]
        o = off.get(bid)
        if o is None:
            problems.append(f"{bid}: not in the official tables")
            continue
        mine_ul = [b["ul_low_mhz"], b["ul_high_mhz"]] if b["ul_low_mhz"] is not None else None
        mine_dl = [b["dl_low_mhz"], b["dl_high_mhz"]] if b["dl_low_mhz"] is not None else None
        if mine_ul != o["ul"]:
            problems.append(f"{bid}: uplink is {mine_ul} here but {o['ul']} in TS {o['spec']} Table {o['table']}")
        if mine_dl != o["dl"]:
            problems.append(f"{bid}: downlink is {mine_dl} here but {o['dl']} in TS {o['spec']} Table {o['table']}")
        if not same_duplex(b["duplex"], o["duplex"], bid):
            problems.append(f"{bid}: duplex is {b['duplex']!r} here but {o['duplex']!r} in TS {o['spec']}")
        if b["duplex"].startswith("FDD") and mine_ul and mine_dl and str(b.get("duplex_spacing_mhz", "")) not in ("", "—"):
            gap = round(mine_dl[0] - mine_ul[0], 3)
            try:
                said = float(str(b["duplex_spacing_mhz"]).replace("−", "-"))
            except ValueError:
                said = None
            if said is not None and said != gap:
                problems.append(f"{bid}: duplex spacing says {said} but DL low minus UL low is {gap}")
    # frequency ranges
    mine_fr = {r["id"]: [float(r["low_mhz"]), float(r["high_mhz"])] for r in bands.get("frequency_ranges", [])}
    for k, v in official["frequency_ranges"].items():
        if k in mine_fr and mine_fr[k] != v:
            problems.append(f"range {k}: {mine_fr[k]} here but {v} in TS 38.101-1 Table 5.1-1")
    for k in official["frequency_ranges"]:
        if k not in mine_fr:
            problems.append(f"range {k}: missing here (TS 38.101-1 Table 5.1-1 has it)")
    # the official channel-number table must agree with the official frequency table, and with our bands
    ebands = {b["id"]: b for b in bands["bands"]}
    for bid, e in official["earfcn_lte"].items():
        o = off.get(bid)
        if o and o["dl"]:
            width = round(o["dl"][1] - o["dl"][0], 3)
            from_channels = round(0.1 * (e["n_dl_high"] - e["n_dl_low"] + 1), 3)
            if width != from_channels or e["fdl_low_mhz"] != o["dl"][0] or e["noffs_dl"] != e["n_dl_low"]:
                problems.append(f"{bid}: the channel-number table (Table 5.7.3-1) does not agree with the band table (Table 5.5-1)")
    rows = {r["id"]: r for r in cellids["cell_ids"]}
    for rid, r in rows.items():
        if rid.startswith("lte:earfcn-b") and r.get("values"):
            v, bid = r["values"], r["values"]["band"]
            e = official["earfcn_lte"].get(bid)
            if e is None:
                problems.append(f"{rid}: {bid} is not in Table 5.7.3-1")
            elif (v["n_low"], v["n_high"]) != (e["n_dl_low"], e["n_dl_high"]):
                problems.append(f"{rid}: {v['n_low']} to {v['n_high']} here but {e['n_dl_low']} to {e['n_dl_high']} in Table 5.7.3-1")
            elif bid in ebands and ebands[bid]["dl_low_mhz"] != e["fdl_low_mhz"]:
                problems.append(f"{rid}: Table 5.7.3-1 starts at {e['fdl_low_mhz']} MHz but the bands file says {ebands[bid]['dl_low_mhz']}")
    facts = official["identity_facts"]
    cmp_ = [("lte:pci", "pci_high", facts["lte_pci_count"]["value"] - 1), ("nr:pci", "pci_high", facts["nr_pci_count"]["value"] - 1),
            ("lte:eci", "eci_bits", facts["eci_bits"]["value"]), ("lte:eci", "enb_bits", facts["macro_enb_id_bits"]["value"]),
            ("nr:nci", "nci_bits", facts["nci_bits"]["value"]), ("nr:nci", "gnb_bits_low", facts["gnb_id_bits_low_high"]["value"][0]),
            ("nr:nci", "gnb_bits_high", facts["gnb_id_bits_low_high"]["value"][1]),
            ("lte:enb-id-sizes", "enb_bits_macro", facts["macro_enb_id_bits"]["value"]), ("lte:enb-id-sizes", "enb_bits_short", facts["short_macro_enb_id_bits"]["value"]),
            ("lte:enb-id-sizes", "enb_bits_long", facts["long_macro_enb_id_bits"]["value"]), ("lte:enb-id-sizes", "enb_bits_home", facts["home_enb_id_bits"]["value"])]
    for rid, key, want in cmp_:
        got = (rows.get(rid, {}).get("values") or {}).get(key)
        if got is None:
            problems.append(f"{rid}: no {key} value to compare")
        elif got != want:
            problems.append(f"{rid}: {key} is {got} here but {want} in the official text")
    return problems


def main():
    problems = compare(load(OFFICIAL), load("content/bands.json"), load("content/cell-ids.json"))
    off = load(OFFICIAL)
    n = len(load("content/bands.json")["bands"])
    if problems:
        print(f"{len(problems)} difference(s) from the official 3GPP tables:")
        for p in problems:
            print(" -", p)
        return 1
    print(f"All {n} bands, {len(off['frequency_ranges'])} frequency ranges, the channel-number rows and the cell-number facts match the official 3GPP tables (checked {off['checked_on']}).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
