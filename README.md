# HUB Scan – installable phone app (PWA)

HUB staff scan the tracking barcode on the AWB sheet (Codabar, e.g. `B8802078747900430D` = AWB 880207874790), and the phone shows which flight and bag the shipment goes to. The app is installed from the browser, with no app store needed.

## Files
| File | What it is |
|---|---|
| `index.html` | The app |
| `manifest.webmanifest` | App name, icon and full-screen setting (needed to install) |
| `sw.js` | Service worker: install support, offline use |
| `icons/` | App icons |

## Setup for IT (about 10 minutes)
1. Copy the whole folder to any web server with **HTTPS**, for example `https://ops.banex.com/hubscan/`. The phone camera only works over https.
2. Make sure the server sends `.webmanifest` as `application/manifest+json`. Most servers do this already.
3. Phones need internet the first time they open the app. It downloads two libraries from cdnjs.cloudflare.com (the barcode reader for iPhone and the Excel reader). After that, scanning works offline.
4. Optional: put `plan.csv` in the same folder. Phones load it automatically when the app opens. This is the "Download Excel" output of the HUB Sorting Priority tool, saved as CSV.
5. Optional: an API link that returns the plan as CSV or JSON (columns AWB, Flight, Flight type, Bag (country), Priority group, Rank). Enter it under Plan → "Load from link" and tick "Reload every 5 min".

When you change any file, change `VERSION` in `sw.js` (for example `hubscan-v2`) so phones pick up the update.

## Installing on a phone
- **Android (Chrome):** open the link, then tap **Install** on the banner in the app, or open the ⋮ menu → **Install app / Add to Home screen**.
- **iPhone (Safari):** open the link → **Share** → **Add to Home Screen**.
- When **Start camera** is tapped the first time, allow camera access.

## Daily use
1. Open **Plan** → **Choose challan (+ AirOps)**. Select the challan report, plus the AirOps export if you have it.
   - The phone works out each AWB's flight using the flight plan and the shipper priority (Corporate → Cash (WALKIN) → IPHW → Agent → CC).
   - Alternatively, load the plan Excel made on the computer.
2. Check the sort date and flight plan (cut-off, countries, kg capacity per flight). These settings are saved on the phone.
3. Tap **Start camera** and scan each AWB barcode. Screen colours: red = Primary, black = Secondary, grey = Next-day, amber = not in plan (keep aside).
   - Beeps: 1 = Primary, 2 = Secondary, 3 = Next-day, long tone = not in plan.
