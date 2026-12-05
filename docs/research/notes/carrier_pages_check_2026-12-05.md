# T47: which carrier uses which band, checked against the carriers' own pages (2026-12-05)

**Result in one line:** 22 carrier rows moved from UNVERIFIED to CURRENT (38 of 68 rows are now trusted, was 16). Nothing was changed by hand: `content/tools/build_bands.py` makes the files (`OFFICIAL` block, `T47` constants).

## Why it works now
On 2026-11-01 att.com, firstnet.com, t-mobile.com, verizon.com and fcc.gov gave "blocked", "not found" or a redirect. On 2026-12-05 firstnet.com, t-mobile.com and verizon.com answer normally, and their pages can be read. att.com and fcc.gov still answer 403 (about.att.com too).

## What was read, and what it settled
| Carrier | Page (read 2026-12-05) | What it says | Rows made CURRENT |
|---|---|---|---|
| T-Mobile | support page "T-Mobile network" (www.t-mobile.com/support/coverage/t-mobile-network), list "T-Mobile network frequencies" | 5GUC: n2 / n25 (1900), n41, n258, n260, n261. Extended Range 5G: n71. 4G LTE: B5, B4, B66. Extended Range 4G LTE: B12, B71. 2G: B2 | LTE B12, B5, B4, B66, B71; NR n2, n25, n258 |
| Verizon | Business Internet Gateway datasheet ("VZW Bands - US Domestic": LTE B2, B5, B13, B48, B66; NR n2, n5, n48, n66, n77) and the TCL LINKZONE 5G UW page (4G 2,4,5,12,13,46,48,66; 5G Nationwide n2/n5/n46/n48/n66; Ultra Wideband n260/n261/n77) | the bands Verizon lists for its own network | LTE B2, B5, B13, B48, B66; NR n2, n5, n66 |
| AT&T | "Radiated Performance Requirements for IoT Devices" v1.8 (iotdevices.att.com), dated 2023-04-16 | LTE B2, B4, B12 are "required"; B5, B14, B29, B30 "highly desired"; 5G n2, n5, n66 "required", n77 "highly desired", n260 "must be enabled" for FR2 | LTE B2, B4, B12; NR n5, n260 |
| AT&T / FirstNet | firstnet.com "Dedicated connectivity" | "Band 14 is spectrum set aside specifically for FirstNet" | LTE B14 |

## What was NOT upgraded, on purpose
- **AT&T B5, B17, B29, B30, B66:** the only AT&T text is a 2023 device document (B5/B29/B30 "highly desired", B17 and B66 only in a test table). That is a wish list for device makers, not a statement that the network uses them today. Needs a current AT&T page or FCC document (att.com and fcc.gov block the robot).
- **Verizon B4:** only on one of the two Verizon pages. **Verizon's iPhone page** lists every band the phone can use, so it was not used (a phone supports more bands than a carrier uses; T-Mobile's page says so too).
- **T-Mobile LTE B2, B25, B41, B17 and NR n66, n77:** the page does not list them as LTE or 5G bands of T-Mobile (it names B2 only under 2G). T-Mobile's business page has the same list.
- **C Spire and Cellcom rows:** no official page was looked at.
- **Old AT&T n2 and n66 (5G):** AT&T's document calls them "required", but our file has no AT&T n2 / n66 rows; adding rows was left for a later task.

## Honest limits
- Verizon's evidence is device datasheets, not a network page. Verizon has no public band list that a robot could reach. T-Mobile's page is the only true network page.
- AT&T's document is 3.5 years old (still hosted on 2026-12-05). The rows keep that in their evidence text.
- A carrier's page says a band is used somewhere, not that it is on the tower next to you.
- The T-Mobile page was fetched live; its text can change. The 3-month re-check ("Keep it fresh") covers all these rows.

## Method
`curl` with a browser user agent into the scratchpad, `pdftotext -layout` for PDFs, text pulled out of the HTML; the band lines above were read by eye from the text. No search-result summaries were used as a source (a search only found the pages).
