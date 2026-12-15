# Read-only event release

Vercel builds the original Vite frontend with npm run build and serves dist only.
No server, account, voting, operator or drawing routes are deployed. Older server
and Docker instructions apply only to the original campaign.

src/results.json is an exact copy of Gavinzip/renaiss-merch at 4da95b2,
src/event-archives/data/football.json. SHA-256 is 647c5f719a3f783fcf5572e901dc3ea446a4872172c3cc2f0c5aa61b8a59b015.
The historical source URL records provenance. Use Merch for future corrections.

src/archive.js points to the Merch R2 release rcf46f71ce3488f0343c1.
The football/ paths in media/event-experience-asset-release.json in Merch
identify the original public artwork and downloadable ledgers by path and SHA-256.
The archived results and presentation use those published assets directly.
The reveal film remains on the original public football R2 bucket. The old live milestone count and live schedule are omitted because the snapshots do not contain the final raw ticket total or full schedule.
