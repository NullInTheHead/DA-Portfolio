# Niharika Choudhary · Engineering portfolio

[Portfolio](https://nullinthehead.github.io/DA-Portfolio/) · [GitHub](https://github.com/NullInTheHead)

Fourteen case studies, from a 1 KiB Verilog cache to a visual inspection system. The website works as static HTML, with interactive examples and scroll-linked transitions in supported browsers.

| Start here | Try this |
|---|---|
| [VisionGuard](https://nullinthehead.github.io/DA-Portfolio/projects/visionguard/) | Find a defect that slipped past the threshold. |
| [MicroInfer](https://nullinthehead.github.io/DA-Portfolio/projects/microinfer/) | Compare a smaller model file with the quality it gives up. |
| [LedgerLens](https://nullinthehead.github.io/DA-Portfolio/projects/ledgerlens/) | Follow an invoice field back to its source. |
| [Project index](https://nullinthehead.github.io/DA-Portfolio/#domains) | Filter by domain, technology, project type or status. The three original analytics projects stay together. |

## Explore

- Step through a cold read and the next three hits in the direct-mapped cache. The diagram illustrates the storage layout. It does not run the RTL.
- Slide between a real cable test image and its anomaly map, compare the GPT-2 weight formats or check the timing and amount of two synthetic debits.
- Filter the project index by domain, technology, project type or status. **Surprise me** opens one matching study.
- The three flagship studies lead to source, demos and measurement protocols. The other studies distinguish individual contributions from team results.

## Local development

Open `index.html` directly to browse the checked-in version. Rebuild with Node.js 20 or newer after changing content.

```sh
npm ci
npm run build
npm test
npx playwright install chromium
npm run test:browser
```

The build and static tests use Node built-ins. Playwright and axe-core are test dependencies. With desktop Chrome installed, `PORTFOLIO_BROWSER=chrome npm run test:browser` uses that browser instead. The test server binds to a temporary local port under `/DA-Portfolio/`.

## Files

- `_src/projects.mjs` holds project data, results, attributions, links and contact details.
- `assets/resumes/` contains the AI/ML PDF used by the main navigation and the Data Analyst PDF linked from Data Analytics & BI. Replace the matching PDF in place to update it without changing the public URL.
- `_src/build.mjs` writes the homepage, study pages, site icon and 404 document. `_src/chip.mjs` and `_src/graphics.mjs` draw the diagrams. `_src/showcase.mjs` supplies the recorded examples and controls.
- `assets/style.css` and `assets/site.js` handle layout, navigation, the index, cache reads and figure viewer. `assets/showcase.css` and `assets/showcase.js` handle the homepage demonstration.
- `_src/site.test.mjs` checks data and generated paths. `_src/browser.cjs` checks responsive layouts, controls, keyboard focus, image decoding, browser errors and selected WCAG rules.

Commit generated HTML together with source changes. GitHub Pages publishes the root of `main`. Keep the existing repository path when testing absolute 404 links. Normal pages use relative paths and have no client-side routing requirement.

## Motion and media

The project deck follows native scrolling. Small windows, reduced motion and browsers without scroll timelines get stacked examples. With JavaScript unavailable, case study links and all project information remain accessible. The motion preference is saved locally when the browser permits it.

The cable images and inspection screenshots use MVTec AD © MVTec Software GmbH under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The cable example is a crop of the missing-wire test image 000. Adaptations include resizing, WebP conversion, model score overlays and screenshots. These derivatives retain the same licence. See the [VisionGuard study](projects/visionguard/index.html) and its linked protocol.

Other evidence images and charts are identified in the corresponding project pages. Blinkit pricing outcomes are simulated. LedgerLens demonstrations use synthetic invoices. Space Grotesk, Manrope and IBM Plex Mono are served locally with their licence files in `assets/fonts/`.
