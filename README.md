# Island / World — Puerto Rico export timeline

## Open the website

Double-click `index.html` to open it in your browser. No installation is required. Keep `index.html`, `style.css`, `data.js`, `app.js`, and `pr_exportsPCI.csv` together.

In VS Code, choose File → Open Folder and select this folder. You can also use the Live Server extension and select Open with Live Server on index.html.

Alternatively, from this folder run:

    python3 -m http.server 8000

Then open http://localhost:8000.

## Page navigation

The website shows one page at a time: Home → Timeline → Explore the data → What now? → Data & methods. Use the header links or Back / Continue buttons to switch screens. Browser Back and Forward work, and each screen has a shareable hash address. Longer individual screens can still scroll on small displays.

## What you can explore

- Click a timeline year: 1947, 1976, 2006, 2011, 2012, 2016, 2017, 2020, 2025, 2026.
- Rank industries by export dollars or distinct product count.
- Compare industries with the previous calendar year and filter by growth, decline, or relative stability.
- Click an industry to open its products and switch between export value and PCI.
- Click or keyboard-select chart points to read exact values.
- Highlight a three-year comparison window around a historical event.
- Return to the Puerto Rico map and choose an industry in the latest supplied data.

## Editing

- `index.html`: page structure and Data & Methods text.
- `style.css`: colors, typography, responsive layout.
- `app.js`: timeline chapter text, questions, source links, and interactions.
- `data.js`: embedded data records and Puerto Rico outline.
- `pr_exportsPCI.csv`: the original supplied dataset, available for download within the website.

The external fonts are optional. Without an internet connection, the site uses system fonts and its charts still work.

## Scope

This is a research prototype based on the timeline structure discussed in chat, not a transcription of every handwritten Canva note. The 2017 prompt was read directly from the board; remaining chapter copy is drafted from the discussion and linked historical sources.

The supplied CSV has 4,271 records spanning 2013–2024. The group's original script joins Census foreign merchandise exports with Atlas HS92 product categories and PCI. It filters exports to above $100,000 and keeps records with PCI. Mainland U.S. shipments are excluded. Sums here are sums of that filtered file, not total outbound trade. Product codes remain four-digit strings.

Historical years without observations use a clearly labelled 2013 or 2024 data view. The 2026 conclusion uses 2024 observations. It does not claim to measure the whole 2026 economy. Events provide context and do not establish causation. The 2025 tariff chapter is a research question and links the distinct 2026 proclamation for follow-up.

The map has a sourced Natural Earth geographic outline. Industry buttons are schematic. No product-to-country destinations, factory locations, small-business characteristics, or historical export values were invented.

## Verification

Checked JavaScript syntax, industry value/count switching, industry-to-product drill-down, comparison highlighting, stable-change filtering, unavailable-year labeling, and final map industry selection in a browser. Checked that the industry/product layouts fit a 360px screen without horizontal page overflow.

## 2026 destination visualization

The 2026 page embeds a bundled copy of the existing Export Journeys visualization in `export-journeys/`. It includes product selection, moving map, destination buttons, and previous/next controls. Keep this folder when moving the website. The original hosted version is linked on the page. Map tiles and Leaflet require internet. All destination routes are explicitly illustrative; the map's preliminary outbound totals include mainland U.S. shipments and should not be compared directly with the foreign-only chart totals.

## Product Profiles integration

Product Profiles is a separate page containing the team's live explorer at https://rbclucia.github.io/Puerto-Rico/#profiles. It is accessible from the header, historical timeline chapter, and product-detail view. The original profiles retain their language controls, product tabs, explanations, data, and citations. They load only when the page is opened and require internet. A full-window fallback is always available. Its 1995–2025 records include mainland U.S. shipments; the older local charts use filtered 2013–2024 foreign-only observations. Selections are independent; the embedded explorer does not claim to follow the local year/product selection automatically.

## Scroll-driven Product Story

The local Product Story tab now keeps its graph visible while narrative steps scroll beside it (below it on narrow displays). IntersectionObserver activates each step, highlights its year, and switches from export value to PCI for the final step. Text and steps are generated from the currently selected product's actual records. Missing years are skipped. Show This Step buttons provide a keyboard-accessible alternative to scrolling. Historical context does not assert causation.

## Zoom navigation

Opening another page zooms into the clicked area, then reveals the destination screen. Moving backward uses an outward transition. Industry-to-product drill-down and evidence tabs also reveal their contents with a short zoom. Header navigation remains available during transitions, and rapid navigation cancels the previous animation. Reduced-motion system preferences skip these effects.

## All-product scroll comparison

Product Story now shows every distinct HS4 category in the selected industry across the entire supplied 2013–2024 period on one shared graph. There is no individual product dropdown. The overview keeps all lines visible; scrolling through one narrative per product highlights that product and mutes, without removing, its peers. Stories are ranked by peak observed export value. A shared axis stays fixed as products change. Choose export value or PCI; the value axis defaults to logarithmic so small series are legible, with a linear alternative. Records separated by missing years are not joined, and isolated observations appear as dots. No products are omitted merely because they have no record in the selected year.

## Flowing graph animation

The shared graph now preserves its SVG series between renders. Export-value/PCI and linear/logarithmic changes tween line and marker positions for 850 ms. The foreground highlight morphs between successive product shapes during scrolling; comparison lines remain visible and their emphasis eases gradually. An interrupted transition starts from the current displayed geometry. Different path lengths are resampled only during animation, then the exact target geometry and missing-year gaps are restored. Reduced-motion preferences skip graph movement.

## Teaching the key concepts

The home page now begins with What Does Puerto Rico Make and leads into Start Here, a six-part introduction: national accounts and trade; export baskets and coverage; an interactive hypothetical RCA example; real 2024 PCI examples and a comprehension check; Product Space and relatedness; and a bridge into the historical timeline. The RCA example updates shares, comparison, and interpretation for ratios below, equal to, and above one. The PCI figures are read from the bundled dataset, not invented. A native Key Concepts dialog is accessible from the menu and chart helpers and covers exports, national accounts, export value/share, RCA, PCI, HS4, Product Space, diversification, concentration, and logarithmic scales. Definitions link to the Atlas, BEA, WCO, or Census.
