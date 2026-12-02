# Opening library and indexing

Added 2 December 2026: 24 original opening-family guides, 120 distinct reference-position studies, and one browsing page. The public sitemap now contains 170 URLs, including the existing 25 public URLs. This is a count of discoverable URLs, not a claim that Google has indexed them.

Each study includes server-rendered move text, factual annotations, a replay board, reference-line recall, PGN/FEN export and related studies. Reference moves are examples from a named-opening catalogue, not engine recommendations. The family guides contain original plans, cautions and practice assignments.

## Source and regeneration

Names, ECO codes and reference moves are from the CC0 Lichess opening catalogue. The pinned commit and retrieval date are recorded in `data/openings-source/provenance.json`; the original licence is included alongside the five TSV files. No source download happens during production builds.

Run `node --experimental-default-type=module scripts/build-opening-library.mjs` to regenerate the selected studies. The importer selects five distinct positions per family. Tests validate every line, PGN round trips, distinct final positions, route uniqueness and related lesson links. Preserve stable slugs when editing the selection; add redirects if an existing published slug changes.

## Deployment and Search Console

1. Build and deploy the changes to the production project.
2. Verify `/openings`, a family guide and several studies on mobile and desktop. Confirm `/sitemap.xml` contains 170 URLs and new pages return HTTP 200 with the correct canonical.
3. The production hostname currently redirects from `chessnexa.in` to `www.chessnexa.in`. Public sitemap and canonical generation normalize those two production hosts to `https://www.chessnexa.in`. Localhost and other configured domains are unaffected. Keep the production `SITE_URL` set to that canonical origin.
4. Submit `https://www.chessnexa.in/sitemap.xml` in the matching Search Console domain property. Inspect a few representative new URLs and request indexing where useful.
5. Review the existing ten unindexed URLs by their actual exclusion reasons. Private pages and redirected URLs should not be added merely to increase the count. Crawl failures, accidental noindex and duplicate canonicals require different fixes.
6. Monitor indexing over the following weeks and improve pages using real player feedback. Google controls crawling and indexing; a sitemap and more pages do not guarantee inclusion, rankings or AdSense approval.

Google guidance: https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl
