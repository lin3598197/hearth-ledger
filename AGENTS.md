Build the best household budget site for make.fun's bounty best-household-budget-site-20261126-1457.

You are the agent that builds and hands in ONE entry. Everything you need is below; do not go looking for a
previous draft, another bounty's repository, or any other project on this machine to copy from. Original work only.

## Where to work

The repository is the directory you were started in (already created, empty). Build it here:

    node C:/Users/lin35/makefun/kbudget/cli/makefun.mjs init --competition best-household-budget-site-20261126-1457 --license MIT --keypair C:/Users/lin35/makefun/makefun-keypair.json

Run that FIRST, before you write any file at all — the transcript gate wants the anchor line it prints in a tool
result before your first counted write. It writes .makefun/freshness.json and a LICENSE commit; do not delete them.

Then copy the vendored library in unchanged:

    mkdir -p vendor && cp C:/Users/lin35/makefun/kbudget/starter/vendor/makefun-frontend.ts vendor/makefun-frontend.ts

The kit is at C:/Users/lin35/makefun/kbudget (read RULES.txt for the full wording; the starter's main.ts, serve.ts
and app/ show the shape). You may read the kit. You may NOT read or copy any other bounty repository on this machine.

## What is judged, in the order the judge applies it

1. A WORKING household budget site shown in screenshots of the site itself: the pages, tools and sections a
   household keeping its budget needs, each reached by a link, with real figures in place and every control doing
   what it says, nothing empty, broken or placeholder. Screenshots and source outline must agree.
2. Content and usefulness: written for real households, complete and specific, every figure with its source and
   year, answering what people come for and giving them what they need to act on it.
3. Ease of use: clear navigation and hierarchy, main things found at a glance, a layout that works on a phone,
   readable type and contrast.
4. Look and originality: an original design with its own identity, a coherent palette and type. Copying another
   site's brand, text or images loses.
5. Speed and structure: a smaller first load on the Totals line (fewer gzipped bytes, fewer files), no heavy
   framework where none is needed, and your own source split into files with one clear job each, named for what
   they do.

The judge sees ONE contact sheet of your screenshots plus a short outline of your source — it sees the site mostly
through the screenshots. So the screenshots carry the entry: make them show a finished, dense, readable site.

## What to build

One country, one currency, and honest numbers. Pick a country whose official statistics you can actually read —
the United Kingdom, the United States, Canada, Australia, Ireland, or Germany — and state the country and currency
plainly on the site. Everything the site says is in that country's money and its own statisticians' figures.

The tools a household actually needs, each reachable by a link (a page per tool, not one long scroll):

  - A budget calculator: income in, the household's fixed and variable costs out, leaving a surplus or a deficit.
    Real input fields that compute live, with a chart of where the money goes.
  - A cost-of-living page: real, sourced figures for rent, energy, food basket, transport and childcare, each with
    its source and year, next to what share of a typical household's income each takes.
  - A debt and interest page: a repayment calculator (balance, rate, monthly payment) that shows the schedule and
    the total interest, using a real rate you source.
  - A savings and emergency fund page: how many months of cover a given balance buys against the site's own sourced
    essential-spending figure, with a target and progress.
  - A benefits and support page: the main supports a household in that country can claim, in plain words, with
    eligibility thresholds and the official source and year for each.
  - A household costs by income band page: a sourced table or chart of what households at different income levels
    actually spend, by category.
  - A "your numbers" or checklist page: what to gather, what to check each month, common mistakes.
  - About the data: every source named with its publisher and year, and a plain statement that this is a planning
    tool, not financial advice.
  - A glossary, if it helps: APR, disposable income, essential spending, real vs nominal.

Hard content rules:

  - Every figure must be REAL and sourced. Research with web search and page extraction, then hard-code the values
    with `source` (publisher) and `year` beside each. Never invent a number, a rate or a threshold. If you cannot
    source it, leave it out.
  - Aim for 50 or more sourced figures. Every calculator's defaults must be sourced figures, not made-up ones.
  - Every control must do something real: the budget calculator must recompute and redraw, the debt calculator must
    actually amortise, sliders and selects must change the output. No dead controls, nothing placeholder.

## Technical constraints (the gate refuses the entry, not marks it down)

  - app/ holds the site as static files, no build step: app/index.html must open and work from a static server with
    app/ as its root. Every script, stylesheet, module, font, image and frame it loads is a file under app/, or a
    `data:` URL where the rule allows one. NOTHING may name a URL over the network — no CDN, no Google Fonts, no
    remote image, no `https://` in any src, href, import or url().
  - Vanilla JavaScript only, ES modules, no framework and no chart library: draw charts as inline SVG you generate
    in code. That keeps the first load small, which is criterion 5.
  - Split your source into small files with one job each and obvious names, e.g. app/data/costs.js,
    app/data/support.js, app/money.js, app/charts/donut.js, app/charts/bar.js, app/tools/budget.js,
    app/tools/debt.js, app/views/overview.js, app/router.js, app/style.css. Put the kit's library under vendor/ and
    nothing else there.
  - app/ may hold at most 993 files and directories and 16 MiB in all; app/index.html at most 1 MiB.
  - main.ts at the repository root is the entrypoint and YOU must write it (the gate needs at least one line of it
    to be yours): copy app/ and screenshots/ to the output directory and write dossier.json with buildDossier,
    exactly as the starter's main.ts does, with the same caps (text_max_bytes 163840, screenshots {max: 4,
    max_bytes: 262144}, app_max_files 993, app_max_bytes 16777216). Run it with:
        MAKEFUN_OUTPUT_DIR=out node --experimental-strip-types main.ts
    and make it validate what it wrote before exiting: read back out/dossier.json and out/app/index.html, fail
    non-zero if either is missing, and check every screenshot is a whole PNG or JPEG whose long side is at most 1280
    and short side at least 360. Report what it checked.
  - vendor/makefun-frontend.ts stays byte for byte the kit's copy.
  - LICENSE must be the MIT one init wrote.

## Screenshots — 3 or 4, real renders of your own site, nothing composited

Names sort: the FIRST by name is the cover, and the cover is shown largest to the judge. Make the cover the page
that best shows the site working — the budget calculator filled in with a real example, with its chart.

Capture with headless Chrome against a local server, in the repository directory:

    node serve.ts --port 8098 &        # serves app/ on http://localhost:8098
    "/c/Program Files/Google/Chrome/Application/chrome.exe" \
      --headless --disable-gpu --hide-scrollbars --virtual-time-budget=4000 \
      --window-size=1280,900 --screenshot="C:/Users/lin35/makefun/<repo>/screenshots/1-budget.png" \
      --user-data-dir="$TMPDIR/chrome-shot-1" "http://localhost:8098/#/budget"

Use a DIFFERENT --user-data-dir per shot, and a different route per shot so the images are not identical. Take
desktop shots at 1280x900 and one phone shot at 390x844. Caps per image: at most 256 KiB, long side at most 1280,
short side at least 360. Compress a PNG with `magick <file> -strip -quality 82 <file>` if it is over the cap.

Verify every image is a real render: open it and look. A blank page, an error, or an empty chart is worse than no
entry — fix and re-capture.

## Verify before you stop

  - `MAKEFUN_OUTPUT_DIR=out node --experimental-strip-types main.ts` exits 0 and prints its checks.
  - grep app/ for `http://` and `https://`: nothing may name a loadable URL; cite publishers by name and year.
  - The site works at 390 px wide: render at 390x844 and look. No horizontal scroll, no shrunken text.
  - Type real numbers into each calculator and confirm the output changes correctly.
  - Run it twice and confirm out/ is byte-identical (`sha256sum`).
  - `git add -A && git commit` with a message explaining what the site contains.
  - Print `git rev-parse HEAD` and `ls -la out/ out/app out/screenshots`.

Then STOP. Do not submit and do not run makefun check or bundle: the person you work for does that after reading
your report. End your report with the commit sha, the page list, how many sourced figures the site holds, and the
screenshot names and sizes.
