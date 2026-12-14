# jameslavrenz.github.io

Personal engineering portfolio for James Lavrenz, plus a CMSIS-NN benchmark page. Static HTML, CSS, and JavaScript. No build step, no server, and no API keys.

This directory is a local review copy. It has not been published. Do not create the GitHub repository or push it until that review is explicit.

## Pages

| URL after publication | File |
| --- | --- |
| `https://jameslavrenz.github.io/` | `index.html` |
| `https://jameslavrenz.github.io/projects/cmsis-nn/` | `projects/cmsis-nn/index.html` |

## Preview

From this directory:

```bash
python3 -m http.server 8765
```

Open `http://127.0.0.1:8765/` and `http://127.0.0.1:8765/projects/cmsis-nn/`.

The charts read JSON with `fetch`. Opening the HTML files directly from disk will show the tables and skip the charts.

## Layout

```
index.html
README.md
assets/css/site.css
assets/js/theme.js
assets/js/charts.js
assets/js/cmsis.js
projects/cmsis-nn/index.html
projects/cmsis-nn/data/
```

`assets/js/charts.js` draws the SVG charts. Speedup is baseline cycles divided by optimized cycles. Reduction is `100 * (baseline - optimized) / baseline`. A speedup below 1, or a negative reduction, is drawn in the regression color.

## Add a project page

1. Create `projects/<name>/index.html`.
2. Link it from a card in `index.html` only after the page exists.
3. Reuse `assets/css/site.css`. Put page-specific numbers in `projects/<name>/data/` as JSON, with a CSV copy when the table is something a reader may want to download.
4. Do not add a card that points at a page that is not in the tree.

## Update a measurement

1. Replace the JSON file under `projects/cmsis-nn/data/`. Keep baseline and optimized cycle counts. Do not store only a ratio if the cycles exist.
2. Update the matching HTML table. The tables are the record if JavaScript does not run. The charts read the JSON.
3. Say what was timed, the board, the compiler and flags, the baseline commit, and whether the result is a kernel or an operator sum.
4. Leave a result out when the raw log or the written report is not available. Do not interpolate a missing shape.

## Update a pull request

Edit the status tag and the sentence in both `index.html` and `projects/cmsis-nn/index.html`. Use the upstream state: open, approved, merged, or closed without a merge. Do not describe a closed pull request as merged.

## Publish later

These steps are for after the local review. They are not part of the current tree.

1. Create an empty public repository named `jameslavrenz.github.io` on the account `jameslavrenz`.
2. Push this directory to the `main` branch.
3. In the repository settings, set GitHub Pages to deploy from the `main` branch root. Do not point it at the CMSIS-NN fork, and do not change that fork’s `gh-pages` branch.

The fork at `jameslavrenz/CMSIS-NN` already publishes an inherited documentation site from `gh-pages`. This portfolio does not use that branch.
