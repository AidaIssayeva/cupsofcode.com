# Claude Year Wrapped page

Page: `https://cupsofcode.com/experiments/claude-year-wrapped/`

This repository contains the generated static site, not its Hugo source. The
new page is standalone HTML/CSS/JavaScript; it needs no build or server. A future
Hugo rebuild should preserve this directory and the homepage, Experiments and Tools links, or
port them into the original Hugo project before generating the site again.

## Analytics configuration

`experiments/claude-year-wrapped/config.js` uses `G-GMGEN0F1NR`, the existing
cupsofcode.com GA4 web stream found in the current homepage and Experiments
listing. No additional account setup is needed. If the site changes properties,
update that measurement ID too. An empty or invalid ID disables collection.

The script loads the Google tag only on `cupsofcode.com` and
`www.cupsofcode.com`, so localhost and previews do not pollute the reports.
The page has its own single GA4 config/page-view call. It does not load the
old Universal Analytics tag. Query strings and fragments are excluded from
the configured page location. Advertising personalization/signals are disabled.

| Question | Event | How to read it |
| --- | --- | --- |
| How many visited the page? | `page_view` | Filter Page path to `/experiments/claude-year-wrapped/`; use Total users for visitors and Views for repeat visits. |
| How many clicked to download? | `wrapped_download` | Total users estimates people; Event count includes repeat download clicks. |
| How many went to GitHub? | `wrapped_github` | Total users estimates people; Event count includes repeat visits. |
| How many liked it? | `wrapped_thank_you` | Event count; limited to one thank you per browser storage profile. |

Custom events include `project=claude_year_wrapped` and a `placement` parameter
(`hero`, `desktop`, `footer` or `thanks`). Register `placement` as an event-scoped
custom dimension if comparing the buttons is useful. No custom dimension is
needed simply to count the three events. These distinct event names avoid
confusion with GA4 enhanced measurement's automatic `click` and `file_download`.
Do not sum the automatic and custom download events as if they were separate people.

In GA4, start with **Reports → Realtime** to verify events after deployment.
For longer-term reporting use the **Events** report (its collection depends on
the property), or **Explore → Free form** with Event name as rows and Event count
and Total users as values. Filter to the `wrapped_` events. Standard reports can
take time to populate. Official reference:
https://developers.google.com/analytics/devguides/collection/ga4/events

The browser records **click intent**, not completed downloads, GitHub clones,
plugin installs, or successful recap generation. GA4 users are an estimate of
people, not verified identities. Browser/ad blockers, cleared storage and
different devices affect counts. Thank-you state is stored locally solely to
prevent routine repeats; GA4 stores the aggregate events, not localStorage.
Storage failures fall back to one thank you per page visit. No public total is
shown because this static site has no authenticated API for reading GA4 counts.

Downloads and GitHub links always work even if analytics is missing or blocked.
Without JavaScript both install guides and ZIP links remain available; the
thank-you button explains that JavaScript is required.

## Download provenance and refresh

Upstream: https://github.com/Eugenius-Studio/claude-year-wrapped

Pinned source: `21c8dffb5d3d7d6deaf0f63aea22a1669e55a5b4`, plugin version 1.0.0.

The ZIP includes the original marketplace (including its hidden `.claude-plugin`
directory), all plugin files, the MIT license, README and INSTALL.txt. It adds
START-HERE.txt for desktop users. Example media and repository maintenance files
are omitted to keep the download small. Runtime files are byte-for-byte upstream.
The two page preview JPGs are copied from the same upstream archive.

To reproduce, download the public source archive and run:

```sh
curl -fL https://codeload.github.com/Eugenius-Studio/claude-year-wrapped/zip/21c8dffb5d3d7d6deaf0f63aea22a1669e55a5b4 -o /tmp/claude-year-wrapped-source.zip
python3 scripts/package-claude-wrapped.py /tmp/claude-year-wrapped-source.zip
```

For a new release, update the pinned commit/version in the script, recheck the
installation instructions, regenerate the archive, and update download links.
The script validates the archive, marketplace paths and copied source bytes,
and emits `downloads/SHA256SUMS.txt`.

## Preview and launch checks

Serve the repository with `python3 -m http.server 8000`, then open
`http://localhost:8000/experiments/claude-year-wrapped/`.

Verify narrow and wide layouts; switch methods with click and arrow keys; copy
commands; download and unzip the ZIP; check GitHub links; click Thank you and
reload; test with JavaScript disabled and with Google blocked. Local previews
do not persist thank-you analytics state because collection is disabled there.
After deployment, confirm all three events in
GA4 Realtime from the production page. Use an owner test browser/profile, then
exclude or account for those test events when measuring the launch.

Installation sources checked:
- https://github.com/Eugenius-Studio/claude-year-wrapped/blob/main/INSTALL.txt
- https://code.claude.com/docs/en/plugins/install
- https://code.claude.com/docs/en/desktop
- https://privacy.claude.com/en/articles/9450526-export-your-claude-data
