# FixedFixes — Prototype Android App

On-demand home-repair broker app connecting homeowners with verified specialist
workers (*mitra*), featuring an **AI price estimator** that gives a fixed price
before the worker arrives — no negotiation.

Built with **React Native + Expo** (runs on Android).

## What's in the prototype

Three screens, all in Indonesian:

1. **Home (`app/index.js`)** — FixedFixes branding, the AI-estimator hero card, the
   7 specialist services (All-Fix, Pipe-Fix, Wall-Fix, E-Fix, Roof-Fix, Tile-Fix,
   Weld-It), a trust strip, a promo banner, and a bottom navigation bar.

2. **AI Estimator chatbot (`app/estimator.js`)** — a chat screen where the user can:
   - type a description of the problem,
   - attach a photo (camera or gallery),
   - (mic icon shown, decorative only — per request),

   and the assistant replies with a **fixed-price estimate** broken down into
   *labor + material + 20% platform margin + 10% safety buffer*, plus a confidence
   score, time estimate, and a "Pesan & Cari Mitra" button.

3. **Partner tracking (`app/tracking.js`)** — a Gojek-style live screen: an animated
   map with the worker's marker moving toward the user's home, ETA pill, partner
   card (name, rating, specialty, plate), chat/call buttons, order summary, and a
   status timeline (Mencari → Dikonfirmasi → Menuju lokasi → Tiba → Pengerjaan →
   Selesai).

### The "AI" estimator

The estimate is produced **locally** (`src/estimator.js`) — no external API, no
keys, nothing to pay for. It:
- matches keywords in the user's text to one of the services,
- detects severity words ("parah", "banjir", …) to scale the job,
- adds a small confidence bump when a photo is attached,
- applies margin + buffer to reach the final fixed price.

This keeps the demo free to run while looking and behaving like a real AI chat.

## Project layout

```
FixedFixes/
├─ app/
│  ├─ _layout.js       # navigation setup
│  ├─ index.js         # Home screen
│  ├─ estimator.js     # AI estimator chatbot
│  └─ tracking.js      # partner tracking (Gojek-style)
├─ src/
│  ├─ theme.js         # colors, spacing, Rupiah formatter
│  ├─ data.js          # services, partners, order stages
│  ├─ estimator.js     # local mock "AI" price logic
│  └─ components/      # Logo, BottomNav, EstimateCard
├─ app.json            # Expo/Android config
└─ package.json
```

## How to run it on an Android phone

1. Install **Node.js** (18+) and the **Expo Go** app from the Play Store.
2. In this folder:
   ```bash
   npm install
   npx expo start
   ```
3. Scan the QR code shown in the terminal with **Expo Go**. The app opens on your
   phone — no build or Android Studio needed.

To make an installable `.apk` later, use `eas build -p android` (requires a free
Expo account).

## Notes

- Colors follow the pitch-deck palette (navy `#1B3A5B` + teal accent `#17A398`).
- All data is mock/static — this is a clickable prototype for the pitch, not a
  production backend.
