# Chemistry Achievers Academy — Chemistry PYQ Hub

CBSE Class XII Chemistry is the first available course. The rebuilt homepage uses a navy, gold and white design. TN Board, NEET, JEE Main/Advanced, CUET and CBSE Class XI are planned, not currently available.

## Data and practice

Existing source banks remain unchanged: 528 board question records, 320 chapter test questions and 500 practice MCQs. Learning and revision pages preserve structured question text, illustrations, solutions, local progress and existing account integration. Timed mode accepts eligible objective questions with valid answer indexes, generates a randomized chapter-based set, supports marking for review, and shows score, accuracy and explanations after submission. Timed results are stored in browser local storage only.

This is a free practice preview: answer data is client-side and must not be used to enforce premium access. Scientific verification, deduplication across other archived banks, server-side exam security, premium membership, administrative controls and cloud synchronization of timed results are future work.

## Cloudflare Pages

- Framework preset: None
- Branch: main after review (rebuild-2027 for preview)
- Build command: `node build.mjs`
- Output directory: `public`

Node.js and Python 3 are required. The build attempts to download CBSE papers and marking schemes from the official archives; when unavailable, original archive links remain. Files exceeding Cloudflare Pages' 25 MiB asset limit are skipped.

For a local build or a Cloudflare fallback without external PDF downloads:

```sh
node build.mjs --skip-paper-downloads
python3 -m http.server 8000 --directory public
```

Before production release, test student authentication and Supabase redirects, verify existing account permissions, check PDF links, and test the mobile and desktop quiz flows. Do not delete the original hosting until DNS and deployment are verified.

Contact: M. Prathap, M.Sc. Chemistry, B.Ed. · WhatsApp 9677795536 · https://chemistryachieversacademy.in/
