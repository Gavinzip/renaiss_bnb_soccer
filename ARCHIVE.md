# Read-only event release

Vercel builds the original Vite frontend with npm run build and serves dist only.
The original schedule and vote screens are read-only. No server, account, vote submission, operator or drawing endpoints are deployed. Older server
and Docker instructions apply only to the original campaign.

src/results.json is an exact copy of Gavinzip/renaiss-merch at 4da95b2,
src/event-archives/data/football.json. SHA-256 is 647c5f719a3f783fcf5572e901dc3ea446a4872172c3cc2f0c5aa61b8a59b015.
The historical source URL records provenance. Use Merch for future corrections.

src/archive.js points to the Merch R2 release rcf46f71ce3488f0343c1.
The football/ paths in media/event-experience-asset-release.json in Merch
identify the original public artwork and downloadable ledgers by path and SHA-256.
The archived results and presentation use those published assets directly.
The reveal film remains on the original public football R2 bucket.

## Schedule and voting

The four public rounds use src/app/data/archivedFixtures.json. The original
fifaRealtime.js calendar readers supplied the dates, scores and venues on
2026-12-15. Team IDs were matched to the original production results by FIFA
team ID. Each winner and FIFA match ID was verified against the corresponding
Merch draw ledger. M96 finished 0–0 before a 4–3 shootout. No wallet data or
vote allocations are imported. The available July 18 vote snapshot predates
the final, so personal balances, voter counts and totals are unavailable.
The live milestone total is not available either.

ArchiveMatches uses the 16 country codes in archivedFixtures.json to load
flag-icons 7.5.0 flags/4x3/{code}.svg from the original football R2 bucket
under archive/2026-v1/{code}.svg. VoteRoom uses src/app/assets/ticket-icon-inverted.png
at archive/2026-v1/ticket.png. All 17 public copies were compared byte for
byte with the original assets. See docs/flag-icons-LICENSE for flag credits.
