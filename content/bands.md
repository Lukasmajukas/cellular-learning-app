# US bands data file: DRAFT v2

**As of:** carrier rows 2026-10-31; band rows 2026-12-05 · **Built by:** the robot, tasks T06, T43 and T07 · **Made by:** `python3 content/tools/build_bands.py` (don't edit by hand; edit the script or the research notes)

**Status of the file:** the band numbers and frequencies (section 1) and the frequency ranges (section 4) were compared with the official 3GPP documents on 2026-12-05 (task T07, ETSI's copies of Release 19): all 83 bands match. A check program repeats it: `python3 content/tools/check_bands_3gpp.py`. Which carrier uses which band (section 2) is partly checked: on 2026-12-05 (task T47) a robot run read the carriers' own pages (T-Mobile's network page, Verizon's datasheets, FirstNet's page, AT&T's IoT requirements document) and made the rows they name CURRENT; the rest still come from search-result summaries and stay UNVERIFIED (AT&T B5, B17, B29, B30, B66 and n66 have no current official page yet; att.com blocks the robot).

**What this is (simple words):** A table of every phone band the research found that matters in the US: its band number, the frequencies it uses, and which companies use it. Every row says how sure we are, when we checked, and where the fact came from. The app reads `bands.json`; this page is the same data for people.

**Status words:** CURRENT (in use now) · HISTORICAL (used before, not now) · PENDING (a sale or change is in progress) · PLANNED (not built yet) · UNVERIFIED (a claim nobody has checked; the app must never quiz on it).

## 1. Band definitions (frequencies)

Every row: status CURRENT (the band exists in the standard), as of 2026-12-05, when it was compared with the official 3GPP table. `Rows` = some carrier row mentions this band; `Active` = a CURRENT or PLANNED carrier claim (not the same as trusted). The rest are 'defined by 3GPP' only. The exact spec, version and table of each row are in `bands.json` (`source`); the old Wikipedia check is kept there as `wikipedia_check`. Frequencies in MHz unless a row says GHz.

### LTE bands

| Band | Rows | Active | Name | Uplink | Downlink | Duplex | Spacing | Relations | Checked how |
|---|---|---|---|---|---|---|---|---|---|
| B2 | yes | yes | PCS (1900) | 1850–1910 | 1930–1990 | FDD | 80 | ⊂ B25 | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B4 | yes | yes | AWS‑1 (1700) | 1710–1755 | 2110–2155 | FDD | 400 | ⊂ B10, ⊂ B66 | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B5 | yes | yes | Cellular (850) | 824–849 | 869–894 | FDD | 45 | ⊂ B26 | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B10 |  |  | Extended AWS (1700) | 1710–1770 | 2110–2170 | FDD | 400 | ⊂ B66; ⊃ B4 | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B12 | yes | yes | Lower SMH (700) | 699–716 | 729–746 | FDD | 30 | ⊂ B85; ⊃ B17 | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B13 | yes | yes | Upper SMH (700) | 777–787 | 746–756 | FDD, UL above DL | −31 | — | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B14 | yes | yes | Upper SMH (700) | 788–798 | 758–768 | FDD, UL above DL | −30 | — | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B17 | yes | yes | Lower SMH (700) | 704–716 | 734–746 | FDD | 30 | ⊂ B12, ⊂ B85 | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B23 |  |  | AWS-4 (2000) | 2000–2020 | 2180–2200 | FDD | 180 | same frequencies as satellite B252 (derived) | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B24 |  |  | Upper L‑Band (1600) | 1626.5–1660.5 ("Uplink restricted to 1627.5–1637.5 MHz and 1646.5–1656.5 MHz") | 1525–1559 ("Downlink restricted to 1526–1536 MHz") | FDD, UL above DL | −101.5 or −120.5 | same frequencies as satellite B255 (derived) | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B25 | yes | yes | Extended PCS (1900) | 1850–1915 | 1930–1995 | FDD | 80 | ⊃ B2 | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B26 | yes |  | Extended Cellular (850) | 814–849 | 859–894 | FDD | 45 | ⊃ B5 (also ⊃ B18/B19, Japan) | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B27 |  |  | SMR (800) | 807–824 | 852–869 | FDD | 45 | overlaps B26 at 814–824 / 859–869 (derived) | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B29 | yes | yes | Lower SMH (700) | — | 717–728 | SDL | — | ⊂ B44 (APT TDD 703–803; not a US band) | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B30 | yes | yes | WCS (2300) | 2305–2315 | 2350–2360 | FDD | 45 | — | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B35 |  |  | PCS TDD (uplink part) | 1850–1910 | (TDD) | TDD | — | — | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B36 |  |  | PCS TDD (downlink part) | 1930–1990 | (TDD) | TDD | — | — | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B37 |  |  | PCS TDD (duplex gap) | 1910–1930 | (TDD) | TDD | — | — | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B41 | yes | yes | BRS (2500) | 2496–2690 | (TDD) | TDD | — | ⊃ B38 (non-US) | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B46 | yes | yes | U-NII-1–4 (5200) | 5150–5925 | (TDD) | TDD | — | ⊃ B47 | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B47 |  |  | U-NII-4 (5900) | 5855–5925 | (TDD) | TDD | — | ⊂ B46 | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B48 | yes | yes | CBRS (3500) | 3550–3700 | (TDD) | TDD | — | ⊃ B49 | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B49 |  |  | C-Band (3500) | 3550–3700 | (TDD) | TDD | — | ⊂ B48 | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B53 |  |  | S-Band (2400) | 2483.5–2495 | (TDD) | TDD | — | — | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B66 | yes | yes | Extended AWS (1700) | 1710–1780 | 2110–2200 ("Downlink between 2180–2200 MHz restricted to intra-band Supplemental Downlink") | FDD (asymmetric) | 400 | ⊃ B4, ⊃ B10 | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B70 | yes |  | Supplementary AWS (1700) | 1695–1710 | 1995–2020 | FDD (asymmetric) | 300 or 295 ("depends on whether the Uplink is paired with the lower or the upper part of the Downlink, with the remainder of the Downlink available for use as intra-band Supplemental Downlink") | — | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B71 | yes | yes | Digital Dividend (600) | 663–698 | 617–652 | FDD, UL above DL | −46 | inside NR n105's ranges (derived) | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B74 |  |  | Lower L‑Band (1500) | 1427–1470 | 1475–1518 | FDD | 48 | — | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B85 |  |  | Extended Lower SMH (700) | 698–716 | 728–746 | FDD | 30 | ⊃ B12, ⊃ B17, per the B12 and B17 rows and the numbers. B85's own "Subset of band" cell reads "12", a Wikipedia error | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B103 |  |  | Upper SMH (700) | 787–788 | 757–758 | FDD, UL above DL | −30 (printed "-30") | — | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |
| B106 |  |  | LMR (900) | 896–901 | 935–940 | FDD | 39 | — | checked against 3GPP TS 36.101 V19.6.0 Table 5.5-1 (ETSI copy, 2026-08) on 2026-12-05: uplink, downlink and duplex mode match |

### LTE satellite bands (B252 etc. are satellite bands, not LTE-U)

| Band | Rows | Active | Name | Uplink | Downlink | Duplex | Spacing | Relations | Checked how |
|---|---|---|---|---|---|---|---|---|---|
| B252 |  |  | AWS-4 (2100) | 2000–2020 | 2180–2200 | FDD | 180 |  | checked against 3GPP TS 36.102 V19.5.0 Table 5.2-1 (ETSI copy, 2026-09) on 2026-12-05: uplink, downlink and duplex mode match |
| B253 |  |  | L-band (US) (1600) | 1668–1675 | 1518–1525 | FDD, UL above DL | −150 |  | checked against 3GPP TS 36.102 V19.5.0 Table 5.2-1 (ETSI copy, 2026-09) on 2026-12-05: uplink, downlink and duplex mode match |
| B255 |  |  | L-band (US) (1600) | 1626.5–1660.5 | 1525–1559 | FDD, UL above DL | −101.5 |  | checked against 3GPP TS 36.102 V19.5.0 Table 5.2-1 (ETSI copy, 2026-09) on 2026-12-05: uplink, downlink and duplex mode match |
| B249 |  |  | L-band (US) (1600) | 1616–1626.5 (TDD) | (TDD) | TDD | — |  | checked against 3GPP TS 36.102 V19.5.0 Table 5.2-1 (ETSI copy, 2026-09) on 2026-12-05: uplink, downlink and duplex mode match |
| B254 |  |  | S-band (2400) | 1610–1626.5 | 2483.5–2500 | FDD | 873.5 |  | checked against 3GPP TS 36.102 V19.5.0 Table 5.2-1 (ETSI copy, 2026-09) on 2026-12-05: uplink, downlink and duplex mode match |
| B256 |  |  | S-band (2100) | 1980–2010 | 2170–2200 | FDD | 190 |  | checked against 3GPP TS 36.102 V19.5.0 Table 5.2-1 (ETSI copy, 2026-09) on 2026-12-05: uplink, downlink and duplex mode match |

### 5G NR bands, FR1 (below 7.125 GHz)

| Band | Rows | Active | Name | Uplink | Downlink | Duplex | Spacing | Relations | Checked how |
|---|---|---|---|---|---|---|---|---|---|
| n2 | yes | yes | PCS (1900) | 1850–1910 | 1930–1990 | FDD | 80 | ⊂ n25 | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n5 | yes | yes | CLR (850) | 824–849 | 869–894 | FDD | 45 | ⊂ n26 | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n12 | yes | yes | Lower SMH (700) | 699–716 | 729–746 | FDD | 30 | ⊂ n85 | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n13 |  |  | Upper SMH (700) | 777–787 | 746–756 | FDD, UL above DL | −31 | — | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n14 |  |  | Upper SMH (700) | 788–798 | 758–768 | FDD, UL above DL | −30 | — | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n24 |  |  | Upper L-band (1600) | 1626.5–1660.5 (restricted to 1627.5–1637.5 and 1646.5–1656.5) | 1525–1559 (restricted to 1526–1536) | FDD, UL above DL | −101.5 | same frequencies as NTN n255 (derived) | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n25 | yes | yes | Extended PCS (1900) | 1850–1915 | 1930–1995 | FDD | 80 | ⊃ n2 | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n26 |  |  | Extended CLR (850) | 814–849 | 859–894 | FDD | 45 | ⊃ n5 (also ⊃ n18, Japan) | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n29 |  |  | Lower SMH (700) | — | 717–728 | SDL | — | — | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n30 |  |  | WCS (2300) | 2305–2315 | 2350–2360 | FDD | 45 | — | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n41 | yes | yes | BRS (2500) | 2496–2690 | (TDD) | TDD | — | ⊃ n38 (non-US); same range as n90 | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n46 |  |  | U-NII-1–4 (5200) | 5150–5925 | (TDD) | TDD | — | — | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n47 |  |  | U-NII-4 (5900) | 5855–5925 | (TDD) | TDD | — | inside n46 (derived; not stated) | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n48 | yes | yes | CBRS (3500) | 3550–3700 | (TDD) | TDD | — | ⊂ n77, ⊂ n78 | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n53 |  |  | S band (2400) | 2483.5–2495 | (TDD) | TDD | — | — | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n66 | yes | yes | Extended AWS (1700 / 2100) | 1710–1780 | 2110–2200 ("Downlink between 2180–2200 MHz restricted to intra-band Supplemental Downlink") | FDD (asymmetric) | 400 | — | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n70 | yes |  | Supplementary AWS (2000) | 1695–1710 | 1995–2020 | FDD (asymmetric) | 300 | — | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n71 | yes | yes | Digital Dividend (600) | 663–698 | 617–652 | FDD, UL above DL | −46 | ⊂ n105 (derived; Wikipedia does not state it) | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n74 |  |  | Lower L-Band (1500) | 1427–1470 | 1475–1518 | FDD | 48 | — | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n77 | yes | yes | C-Band (3700) | 3300–4200 | (TDD) | TDD | — | ⊃ n78, ⊃ n48 | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n78 |  |  | C-Band (3500) | 3300–3800 | (TDD) | TDD | — | ⊂ n77; ⊃ n48 | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n79 |  |  | C-Band (4500) | 4400–5000 | (TDD) | TDD | — | — | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n85 |  |  | Extended Lower SMH (700) | 698–716 | 728–746 | FDD | 30 | ⊃ n12 | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n90 |  |  | BRS (2500) | 2496–2690 | (TDD) | TDD | — | ⊃ n38 | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n96 |  |  | U-NII-5–8 (6000) | 5925–7125 | (TDD) | TDD | — | ⊃ n102 (stated); ⊃ n104 (derived) | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n99 |  |  | Upper L-band (1600) | 1626.5–1660.5 (restricted as for n24) | — | SUL | — | same as n24's UL (derived) | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n102 |  |  | U-NII-5 (6200) | 5925–6425 | (TDD) | TDD | — | ⊂ n96 | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n104 |  |  | U-NII-6–8 (6700) | 6425–7125 | (TDD) | TDD | — | ⊂ n96 (derived; not stated) | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n105 |  |  | Digital Dividend (600) | 663–703 | 612–652 | FDD, UL above DL | −51 | ⊃ n71 (derived) | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |
| n106 |  |  | LMRS (900) | 896–901 | 935–940 | FDD | 39 | — | checked against 3GPP TS 38.101-1 V19.7.0 Table 5.2-1 (ETSI copy, 2026-10) on 2026-12-05: uplink, downlink and duplex mode match |

### 5G NR bands, FR2 (mmWave, GHz)

| Band | Rows | Active | Name | Uplink | Downlink | Duplex | Spacing | Relations | Checked how |
|---|---|---|---|---|---|---|---|---|---|
| n257 |  |  | LMDS (28) | 26.50–29.50 |  | TDD |  | ⊃ n261 | checked against 3GPP TS 38.101-2 V19.5.0 Table 5.2-1 (ETSI copy, 2026-09) on 2026-12-05: uplink, downlink and duplex mode match |
| n258 | yes | yes | K-band (26) | 24.25–27.50 |  | TDD |  | — | checked against 3GPP TS 38.101-2 V19.5.0 Table 5.2-1 (ETSI copy, 2026-09) on 2026-12-05: uplink, downlink and duplex mode match |
| n259 |  |  | V-band (41) | 39.50–43.50 |  | TDD |  | — | checked against 3GPP TS 38.101-2 V19.5.0 Table 5.2-1 (ETSI copy, 2026-09) on 2026-12-05: uplink, downlink and duplex mode match |
| n260 | yes | yes | Ka-band (39) | 37.00–40.00 |  | TDD |  | — | checked against 3GPP TS 38.101-2 V19.5.0 Table 5.2-1 (ETSI copy, 2026-09) on 2026-12-05: uplink, downlink and duplex mode match |
| n261 | yes | yes | Ka-band (28) | 27.50–28.35 |  | TDD |  | ⊂ n257 | checked against 3GPP TS 38.101-2 V19.5.0 Table 5.2-1 (ETSI copy, 2026-09) on 2026-12-05: uplink, downlink and duplex mode match |
| n262 |  |  | V-band (47) | 47.20–48.20 |  | TDD |  | — | checked against 3GPP TS 38.101-2 V19.5.0 Table 5.2-1 (ETSI copy, 2026-09) on 2026-12-05: uplink, downlink and duplex mode match |
| n263 |  |  | V-band (60) | 57.00–71.00 |  | TDD |  | — | checked against 3GPP TS 38.101-2 V19.5.0 Table 5.2-1 (ETSI copy, 2026-09) on 2026-12-05: uplink, downlink and duplex mode match |

### 5G NR satellite bands

| Band | Rows | Active | Name | Uplink | Downlink | Duplex | Spacing | Relations | Checked how |
|---|---|---|---|---|---|---|---|---|---|
| n252 |  |  | AWS-4 (2100 MHz) | 2000–2020 MHz | 2180–2200 MHz | FDD | 180 |  | checked against 3GPP TS 38.101-5 V19.6.0 Table 5.2.2-1 (ETSI copy, 2026-09) on 2026-12-05: uplink, downlink and duplex mode match |
| n255 |  |  | L-band (1600 MHz) | 1626.5–1660.5 MHz | 1525–1559 MHz | FDD, UL above DL | −101.5 |  | checked against 3GPP TS 38.101-5 V19.6.0 Table 5.2.2-1 (ETSI copy, 2026-09) on 2026-12-05: uplink, downlink and duplex mode match |
| n253 |  |  | L-band (1600 MHz) | 1668–1675 MHz | 1518–1525 MHz | FDD, UL above DL | −150 |  | checked against 3GPP TS 38.101-5 V19.6.0 Table 5.2.2-1 (ETSI copy, 2026-09) on 2026-12-05: uplink, downlink and duplex mode match |
| n251 |  |  | L-band (1600 MHz) | 1626.5–1660.5 MHz | 1518–1559 MHz | FDD, UL above DL | −108.5 |  | checked against 3GPP TS 38.101-5 V19.6.0 Table 5.2.2-1 (ETSI copy, 2026-09) on 2026-12-05: uplink, downlink and duplex mode match |
| n250 |  |  | L-band (1600 MHz) | 1668–1675 MHz | 1518–1559 MHz | FDD, UL above DL | −150 |  | checked against 3GPP TS 38.101-5 V19.6.0 Table 5.2.2-1 (ETSI copy, 2026-09) on 2026-12-05: uplink, downlink and duplex mode match |
| n254 |  |  | S-band (downlink) / L-band (uplink) (2400 MHz) | 1610–1626.5 MHz | 2483.5–2500 MHz | FDD | 873.5 |  | checked against 3GPP TS 38.101-5 V19.6.0 Table 5.2.2-1 (ETSI copy, 2026-09) on 2026-12-05: uplink, downlink and duplex mode match |
| n256 |  |  | S-band (2100 MHz) | 1980–2010 MHz | 2170–2200 MHz | FDD | 190 |  | checked against 3GPP TS 38.101-5 V19.6.0 Table 5.2.2-1 (ETSI copy, 2026-09) on 2026-12-05: uplink, downlink and duplex mode match |
| n510 |  |  | Ka-band (28 GHz) | 27.50–28.35 GHz | 17.30–20.20 GHz | FDD | — |  | checked against 3GPP TS 38.101-5 V19.6.0 Table 5.2.3-1 (ETSI copy, 2026-09) on 2026-12-05: uplink, downlink and duplex mode match |
| n511 |  |  | Ka-band (28 GHz) | 28.35–30.00 GHz | 17.30–20.20 GHz | FDD | — |  | checked against 3GPP TS 38.101-5 V19.6.0 Table 5.2.3-1 (ETSI copy, 2026-09) on 2026-12-05: uplink, downlink and duplex mode match |

## 2. Which carrier uses which band

Source for every row: docs/research/notes/us_bands.md, carrier x band matrix (built from web-search summaries; SEC/FCC/press pages were not reachable). As of 2026-10-31. 'Claim' is what the research said; 'Status' is what we trust. Only claims with a cited source keep their status; the rest are UNVERIFIED until checked (the re-check is part of the 'Keep it fresh' level).

### LTE

| Band | Carrier | Claim | Status | Evidence | Note |
|---|---|---|---|---|---|
| B2 | AT&T | CURRENT | CURRENT | carrier's own requirements document (2023; band is 'required') | LTE Band 2 is 'required' for AT&T's network |
| B2 | Verizon | CURRENT | CURRENT | carrier's own datasheets (two Verizon pages; device specs, not a network page) | both pages list LTE B2; plus Array PCS licences (Jun 2026; band mix disputed) |
| B2 | T-Mobile | CURRENT | UNVERIFIED | weak source | as B2/B25 |
| B2 | C Spire | CURRENT | UNVERIFIED | weak source |  |
| B4 | AT&T | CURRENT | CURRENT | carrier's own requirements document (2023; band is 'required') | LTE Band 4 is 'required'; B66 is only in the document's test table, so B66 stays UNVERIFIED (research grouped this as B4/B66) |
| B66 | AT&T | CURRENT | UNVERIFIED | unverified background knowledge | main capacity layer | T47: the carrier's page does not name this band (research grouped this as B4/B66) |
| B4 | Verizon | CURRENT | UNVERIFIED | unverified background knowledge | main capacity layer | T47: the carrier's page does not name this band (research grouped this as B4/B66) |
| B66 | Verizon | CURRENT | CURRENT | carrier's own datasheets (two Verizon pages; device specs, not a network page) | both pages list LTE B66; B4 is on one page only, so B4 stays UNVERIFIED (research grouped this as B4/B66) |
| B4 | T-Mobile | CURRENT | CURRENT | carrier's own page (live) | page lists Band 4 (1700/2100 MHz) and Band 66 under 4G LTE (research grouped this as B4/B66) |
| B66 | T-Mobile | CURRENT | CURRENT | carrier's own page (live) | page lists Band 4 (1700/2100 MHz) and Band 66 under 4G LTE (research grouped this as B4/B66) |
| B66 | Dish / Boost (EchoStar) | HISTORICAL | UNVERIFIED | unverified background knowledge | own network wound down; LTE use on this band not shown by the source (research grouped this as B4/B66) |
| B4 | C Spire | CURRENT | UNVERIFIED | weak source | B4 (research grouped this as B4/B66) |
| B5 | AT&T | CURRENT | UNVERIFIED | unverified background knowledge | coverage layer |
| B5 | Verizon | CURRENT | CURRENT | carrier's own datasheets (two Verizon pages; device specs, not a network page) | both pages list LTE B5 |
| B5 | T-Mobile | CURRENT | CURRENT | carrier's own page (live) | page lists Band 5 (850 MHz) under 4G LTE; it does not say where |
| B5 | Cellcom (Nsight) | CURRENT | UNVERIFIED | source names n5, not B5 | source lists 850 MHz as n5 only; LTE B5 is an inference |
| B12 | AT&T | CURRENT | CURRENT | carrier's own requirements document (2023; band is 'required') | LTE Band 12 is 'required'; B17 is only in the document's test table, so B17 stays UNVERIFIED; plus Array 700 (Jan 2026) (research grouped this as B12/B17/B85) |
| B17 | AT&T | CURRENT | UNVERIFIED | consistent with Wikipedia deployments table (undated) | B/C blocks, shown as B17 or B12; plus Array 700 (Jan 2026) | T47: the carrier's page does not name this band (research grouped this as B12/B17/B85) |
| B12 | T-Mobile | CURRENT | CURRENT | carrier's own page (live) | page lists Band 12 (700 MHz) under 'Extended Range 4G LTE'; B17 is not listed (research grouped this as B12/B17/B85) |
| B12 | C Spire | CURRENT | UNVERIFIED | weak source | B12 (research grouped this as B12/B17/B85) |
| B13 | Verizon | CURRENT | CURRENT | carrier's own datasheets (two Verizon pages; device specs, not a network page) | both pages list LTE B13 |
| B13 | Cellcom (Nsight) | CURRENT | UNVERIFIED | source says access, not use | has access to Verizon 700 MHz (LRA partner); B13 use not confirmed |
| B14 | AT&T | CURRENT | CURRENT | carrier's own page (live) | FirstNet public-safety spectrum on AT&T's network (20 MHz at 700 MHz) |
| B25 | T-Mobile | CURRENT | UNVERIFIED | consistent with Wikipedia deployments table (undated) |  |
| B26 | T-Mobile | HISTORICAL | HISTORICAL | cited source | 800 MHz licences sold, closed 2026-08-10 (the ex-Sprint 800 MHz slice touches B26 and B27) |
| B29 | AT&T | CURRENT | UNVERIFIED | unverified background knowledge | downlink-only booster |
| B29 | Dish / Boost (EchoStar) | HISTORICAL | UNVERIFIED | unverified background knowledge | E block; LTE use not shown by the source |
| B30 | AT&T | CURRENT | UNVERIFIED | unverified background knowledge | capacity layer |
| B41 | T-Mobile | CURRENT | UNVERIFIED | consistent with Wikipedia deployments table (undated) | residual LTE; mostly moved to n41 |
| B46 | AT&T | CURRENT | UNVERIFIED | unverified background knowledge | limited, urban |
| B46 | Verizon | CURRENT | UNVERIFIED | unverified background knowledge | limited, urban |
| B46 | T-Mobile | CURRENT | UNVERIFIED | unverified background knowledge | limited, urban |
| B48 | Verizon | CURRENT | CURRENT | carrier's own datasheets (two Verizon pages; device specs, not a network page) | both pages list LTE B48 (CBRS) |
| B70 | Dish / Boost (EchoStar) | HISTORICAL | HISTORICAL | cited source | traffic moved to AT&T by 2025-11-15 |
| B71 | AT&T | PLANNED | PLANNED | cited source | owns ~20 MHz since 2026-07-28; multiyear build |
| B71 | T-Mobile | CURRENT | CURRENT | carrier's own page (live) | page lists Band 71 (600 MHz) under 'Extended Range 4G LTE' |
| B71 | Dish / Boost (EchoStar) | HISTORICAL | HISTORICAL | cited source | licences now AT&T's |
| B71 | C Spire | CURRENT | UNVERIFIED | consistent with Wikipedia deployments table (undated) | research lists n71; Wikipedia deployments table also lists LTE B71 (undated) |
| B25 | C Spire | CURRENT | UNVERIFIED | consistent with Wikipedia deployments table (undated) | listed only in Wikipedia's deployments table |
| B41 | C Spire | CURRENT | UNVERIFIED | consistent with Wikipedia deployments table (undated) | listed only in Wikipedia's deployments table |

### NR

| Band | Carrier | Claim | Status | Evidence | Note |
|---|---|---|---|---|---|
| n2 | Verizon | CURRENT | CURRENT | carrier's own datasheets (two Verizon pages; device specs, not a network page) | both pages list n2 |
| n2 | T-Mobile | CURRENT | CURRENT | carrier's own page (live) | page lists 'Band n2 / n25 (1900MHz)' under Ultra Capacity 5G |
| n2 | C Spire | CURRENT | UNVERIFIED | weak source |  |
| n5 | AT&T | CURRENT | CURRENT | carrier's own requirements document (2023; band is 'required') | 5G band n5 is 'required' |
| n5 | Verizon | CURRENT | CURRENT | carrier's own datasheets (two Verizon pages; device specs, not a network page) | both pages list n5 |
| n5 | Cellcom (Nsight) | CURRENT | CURRENT | cited source |  |
| n12 | C Spire | CURRENT | UNVERIFIED | weak source |  |
| n25 | T-Mobile | CURRENT | CURRENT | carrier's own page (live) | page lists 'Band n2 / n25 (1900MHz)' under Ultra Capacity 5G |
| n41 | T-Mobile | CURRENT | CURRENT | cited source | 'Ultra Capacity' core |
| n41 | C Spire | CURRENT | UNVERIFIED | weak source |  |
| n48 | Private networks / cable (a category, not a carrier) | CURRENT | UNVERIFIED | unverified background knowledge | private 5G and cable offload |
| n66 | Verizon | CURRENT | CURRENT | carrier's own datasheets (two Verizon pages; device specs, not a network page) | both pages list n66 |
| n66 | T-Mobile | CURRENT | UNVERIFIED | unverified background knowledge | some |
| n66 | Dish / Boost (EchoStar) | HISTORICAL | HISTORICAL | cited source | all 5G Network traffic moved to AT&T by 2025-11-15 |
| n70 | Dish / Boost (EchoStar) | HISTORICAL | HISTORICAL | cited source | all 5G Network traffic moved to AT&T by 2025-11-15 |
| n71 | AT&T | PLANNED | PLANNED | cited source | multiyear |
| n71 | T-Mobile | CURRENT | CURRENT | cited source | 'Extended Range' |
| n71 | Dish / Boost (EchoStar) | HISTORICAL | HISTORICAL | cited source | all 5G Network traffic moved to AT&T by 2025-11-15 |
| n71 | C Spire | CURRENT | UNVERIFIED | weak source |  |
| n77 | AT&T | CURRENT | CURRENT | cited source | '5G+': C-band plus 3.45 GHz incl. EchoStar 30 MHz on ~23k sites |
| n77 | Verizon | CURRENT | CURRENT | cited source | '5G UW': C-band; mid-band reached 175M+ people (DCD) (weak: ~161 MHz average; weak source, do not quiz) |
| n77 | T-Mobile | UNCONFIRMED (holds licences) | UNVERIFIED | weak source | ~40 MHz C-band licences; live use unconfirmed |
| n77 | C Spire | CURRENT | UNVERIFIED | weak source |  |
| n258 | T-Mobile | CURRENT | CURRENT | carrier's own page (live) | page lists Band n258 (24 GHz) under Ultra Capacity 5G |
| n260 | AT&T | CURRENT | CURRENT | carrier's own requirements document (2023; band is 'required') | FR2 band n260 'must be enabled' where mmWave is supported (settles the old source conflict) |
| n260 | Verizon | CURRENT | CURRENT | cited source | mmWave |
| n261 | Verizon | CURRENT | CURRENT | cited source | mmWave |
| n261 | Cellcom (Nsight) | CURRENT | CURRENT | cited source | mmWave |

## 3. Spectrum changes (who owns the licences; not the same as 'uses the band')

A sale changes who owns a slice of spectrum. It does not always mean a phone sees that band on that company's towers (for example SpaceX plans satellite use). Statuses here: CURRENT = the deal closed; PENDING = announced or approved, not closed; UNVERIFIED = a report only.

| Date | Bands | From | To | Status | Note |
|---|---|---|---|---|---|
| 2025-08 | B71/n71, B12, B2/B25, B66, n41 | UScellular | T-Mobile | CURRENT | closed; about 30% of UScellular's spectrum |
| 2025-11 | 1695-1710 MHz (B70 uplink) | EchoStar | SpaceX | PENDING | unpaired AWS-3, about $2.6B in stock; SpaceX would use it for satellites, not LTE B70 |
| 2026-01-13 | n77 (3.45 GHz), B12/B17 (700 MHz) | Array (ex-UScellular) | AT&T | CURRENT | closed, $1.018B |
| 2026-05-05 | B12 (700 MHz) | Array (ex-UScellular) | T-Mobile | CURRENT | closed, $74.8M |
| 2026-05-12 | B71 (600 MHz) | Array (ex-UScellular) | T-Mobile | CURRENT | closed, $86.4M |
| 2026-06-01 | B2 (PCS), B66 (AWS) | Array (ex-UScellular) | Verizon | CURRENT | closed; sources disagree on the exact bands (AWS-3/AWS-1/PCS vs. AWS/cellular/PCS) |
| 2026-07-28 | n77 (3.45 GHz), B71/n71 (600 MHz) | EchoStar | AT&T | CURRENT | closed |
| 2026-08-10 | B26 (800 MHz, 817-824/862-869), B71 | T-Mobile | Grain Management | CURRENT | 800 MHz sold for $2.9B cash plus Grain's 600 MHz licences; the ex-Sprint 800 MHz slice touches both B26 and B27 |
| 2026-10 | B26 (800 MHz) | Grain Management | SpaceX | UNVERIFIED | only a news headline ('reportedly agreed'), FCC status unknown |
| 2027-11-30 | B70/n70 downlink, B66 2180-2200, B23 (AWS-4 / H-block) | EchoStar (trust) | SpaceX | PENDING | final transfer expected on or about this date |

Sources for each row are in `bands.json` (`spectrum_changes`). Same caveat as section 2: they come from search summaries, and the pages themselves were not opened.

## 4. Frequency ranges (FR1 and FR2)

| Id | Name | Range | Status |
|---|---|---|---|
| FR1 | Frequency Range 1 (below 7.125 GHz) | 410 to 7125 MHz | CURRENT |
| FR2 | Frequency Range 2 (mmWave): FR2-1 and FR2-2 together | 24.25 to 71 GHz | CURRENT |
| FR2-1 | FR2-1 (the lower part of mmWave) | 24.25 to 52.6 GHz | CURRENT |
| FR2-2 | FR2-2 (the upper part of mmWave) | 52.6 to 71 GHz | CURRENT |

As of 2026-12-05. Source: 3GPP TS 38.101-1 V19.7.0 (2026-10), Table 5.1-1 (ETSI copy), https://www.etsi.org/deliver/etsi_ts/138100_138199/13810101/19.07.00_60/ts_13810101v190700p.pdf; checked 2026-12-05. FR2 is split by the standard into FR2-1 and FR2-2; the two parts together are the old 'FR2'.

## 5. Known problems (from the research and the T42 review)

- B252 and B255 are satellite bands in the current standard. The older notes called them LTE-U; that meaning is dropped.
- B23 is marked 'not applicable' by Wikipedia, so it is HISTORICAL with `not_applicable: true`; the app must not quiz it as live. B70's channel-size note is unclear (the 25 MHz size is an NR thing, not LTE).
- n250, n251, n510 and n511 have different uplink and downlink widths but plain 'FDD'. Checked in T07: the official satellite tables print them exactly so.
- Twin bands can disagree on 'Rows' (B13 has carrier rows, n13 has none) because the research matrix only lists some NR bands.
- Left out on purpose (all unverified): B48 private/cable [U], B13 Appalachian [U], legacy UScellular NR rows [W]. UScellular's network is now T-Mobile's.
- AST SpaceMobile direct-to-cell on AT&T/Verizon 700/850 MHz is satellite service, not a carrier row; not modelled yet.
- Wikipedia's carrier lists are older than the 2026 spectrum sales (T-Mobile 800 MHz, UScellular, EchoStar), so they are not used for status.
- C Spire's band list is unsettled (weak sources only). The NR carrier table has no cited source for most rows.
- B29 is called 'SDL' (downlink only) here. TS 36.101 prints it as 'FDD' with a note that it is restricted to carrier aggregation, so the duplex label is a common name, not a different number (T07).
- Checked against the 3GPP documents in T07 (2026-12-05); carrier-code list: `content/carrier-codes.md` (not covered by T07).

## 6. Official footnotes worth knowing (T07)

The official tables carry notes that are teachable facts. They come word for word from the spec's tables, shortened. Each belongs to the band's row in `bands.json` (`official_notes`).

| Band | Official note |
|---|---|
| B23 | TS 36.101 Table 5.5-1 note 1: 'Band 6, 23 is not applicable'. |
| B29 | TS 36.101 Table 5.5-1 note 2: restricted to E-UTRA operation when carrier aggregation is configured (it is a downlink-only band; the table prints 'FDD', 'SDL' is the common name). |
| B46 | TS 36.101 Table 5.5-1 note 8: an unlicensed band, restricted to licensed-assisted operation (Frame Structure Type 3). |
| B49 | TS 36.101 Table 5.5-1 note 16: restricted to licensed-assisted operation (Frame Structure Type 3). |
| B66 | TS 36.101 Table 5.5-1 note 4: the range 2180-2200 MHz of the downlink band is restricted to operation when carrier aggregation is configured. |
| B70 | TS 36.101 Table 5.6.1-1 note 4: the 20 MHz channel is restricted to operation when carrier aggregation is configured. TS 36.101 Table 5.5-1 note 10: parts of the downlink band are restricted to carrier aggregation. |
| B103 | TS 36.101 Table 5.6.1-1 note 7: this band is for standalone NB-IoT operation only; none of the standard E-UTRA channel bandwidths applies. |
| n77 | TS 38.101-1 Table 5.2-1 note 12: in the USA this band is restricted to 3450-3550 MHz and 3700-3980 MHz (Canada: 3450-3650 and 3650-3980 MHz). |
