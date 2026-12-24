# S.A.V.E.R — Smart Ambulance & Vehicle Emergency Response

AI-powered emergency dispatch prototype featuring:
- **Phase 1 (Dispatcher):** Real-time speech-to-text (English / Bahasa Melayu / Mixed), clinical triage & symptom extraction, Malaysian location resolution, and nearest emergency hospital ranking via real road travel time.
- **Phase 2 (Route Optimisation):** Live route comparison (Optimal / Alternative / Emergency Backup) with Google Maps Platform Isochrones (5-min & 10-min traffic-aware reachability zones).
- **Phase 3 (Traffic Sync):** Real-time ambulance simulation with automated pre-green intersection clearance.

## Setup

1. Copy `config.example.js` to `config.js`:
   ```bash
   cp config.example.js config.js
   ```
2. Open `config.js` and add your Google Maps Platform API key (requires **Maps JavaScript API**, **Places API (New)**, and **Isochrones API**).
3. Run locally:
   - **Windows:** Double-click `START_SAVER.bat`
   - **Mac/Linux:** Run `python3 -m http.server 8000` and open `http://localhost:8000` in Chrome or Edge.
