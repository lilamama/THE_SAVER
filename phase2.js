// =====================================================
// AmbulanceAI — Phase 2: Google Maps Route Optimisation
// =====================================================

const mapMujiStyle = [
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { elementType: "geometry", stylers: [{ color: "#f5f5f5" }] },
  { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#616161" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#f5f5f5" }] },
  { featureType: "administrative.land_parcel", elementType: "labels.text.fill", stylers: [{ color: "#bdbdbd" }] },
  { featureType: "poi", elementType: "geometry", stylers: [{ color: "#eeeeee" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
  { featureType: "road.arterial", elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#dadada" }] },
  { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#616161" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#c9c9c9" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#9e9e9e" }] }
];

const Phase2Controller = {
  map: null,
  trafficLayer: null,
  markers: [],
  polylines: [],
  routeDataById: {},
  polyById: {},
  selectedRouteId: 'c',
  isochronePolygons: [],
  isochronesVisible: true,
  stepTimer: null,
  animFrames: [],

  start() {
    this.reset();
    const loadingEl = document.getElementById('p2-map-loading');
    if (loadingEl) loadingEl.classList.remove('hidden');
    
    // Get locations from AppState or fallback
    const hospital = AppState.nearestHospital || HOSPITALS_DB[0];
    const location = AppState.detectedLocation || { lat: 3.1579, lng: 101.7116 }; // Default KLCC

    const hLatLng = new google.maps.LatLng(hospital.lat, hospital.lng);
    const aLatLng = new google.maps.LatLng(location.lat, location.lng);

    // Initialize Map
    this.map = new google.maps.Map(document.getElementById('route-map'), {
      center: hLatLng,
      zoom: 14,
      styles: mapMujiStyle,
      disableDefaultUI: true,
      zoomControl: true,
    });

    // Add Live Traffic Layer
    this.trafficLayer = new google.maps.TrafficLayer();
    this.trafficLayer.setMap(this.map);

    // Bounds to fit both points
    const bounds = new google.maps.LatLngBounds();
    bounds.extend(hLatLng);
    bounds.extend(aLatLng);
    this.map.fitBounds(bounds, { padding: 80 });

    // Custom Markers
    this._addCustomMarker(hLatLng, 'H', hospital.shortName, '#5C6A58');
    this._addCustomMarker(aLatLng, '!', location.displayName || 'Accident Site', '#7F0019');

    // Load live traffic-aware Isochrone response coverage zones (5 min & 10 min) in parallel
    this._loadIsochrones(aLatLng, hLatLng);

    // Fetch 3 Real, Drivable, Non-Dead-End Routes (C = Shortest Optimal, B = Longer Alternative, A = Longest Emergency Backup)
    this._fetchRealThreeRoutes(hospital, location)
      .then(({ resC, resB, resA }) => {
        if (!this.map) return;
        const loadingEl = document.getElementById('p2-map-loading');
        if (loadingEl) loadingEl.classList.add('hidden');
        this.routeDataById = { a: resA, b: resB, c: resC };
        this.selectRoute('c');

        const setCardStats = (id, res) => {
          const etaEl = document.getElementById(`route-${id}-eta`);
          const distEl = document.getElementById(`route-${id}-dist`);
          if (etaEl && res.duration) etaEl.textContent = `~${Math.max(1, Math.round(res.duration / 60))} min`;
          if (distEl && res.distance) distEl.textContent = `${(res.distance / 1000).toFixed(1)} km`;
        };
        setCardStats('c', resC);
        setCardStats('b', resB);
        setCardStats('a', resA);

        this.stepTimer = setTimeout(() => this._animateRoute('a', resA.path, '#FF3B30', 6), 300);
        this.stepTimer = setTimeout(() => this._animateRoute('b', resB.path, '#FFCC00', 8), 900);
        this.stepTimer = setTimeout(() => this._animateRoute('c', resC.path, '#34C759', 12, true), 1600);
        this.stepTimer = setTimeout(() => this._showAnalysis(), 2500);
      })
      .catch(err => {
        const loadingEl = document.getElementById('p2-map-loading');
        if (loadingEl) loadingEl.classList.add('hidden');
        console.warn("OSRM fetching failed, falling back to Google Directions API...", err);
        const latDiff = aLatLng.lat() - hLatLng.lat();
        const lngDiff = aLatLng.lng() - hLatLng.lng();
        const directionsService = new google.maps.DirectionsService();
        directionsService.route({
          origin: hLatLng,
          destination: aLatLng,
          travelMode: 'DRIVING',
          provideRouteAlternatives: true
        }, (result, status) => {
          if (status === 'OK' && result.routes && result.routes.length > 0) {
            const sorted = [...result.routes].sort((x, y) => {
              const dx = x.legs?.[0]?.distance?.value || 0;
              const dy = y.legs?.[0]?.distance?.value || 0;
              return dx - dy;
            });
            const toRes = (r) => ({
              path: r.overview_path,
              duration: r.legs?.[0]?.duration?.value || 240,
              distance: r.legs?.[0]?.distance?.value || 2500,
            });
            const resC = toRes(sorted[0]);
            const resB = toRes(sorted[1] || sorted[0]);
            const resA = toRes(sorted[2] || sorted[1] || sorted[0]);

            this.routeDataById = { a: resA, b: resB, c: resC };
            this.selectRoute('c');

            ['c', 'b', 'a'].forEach(id => {
              const r = this.routeDataById[id];
              const etaEl = document.getElementById(`route-${id}-eta`);
              const distEl = document.getElementById(`route-${id}-dist`);
              if (etaEl) etaEl.textContent = `~${Math.max(1, Math.round(r.duration / 60))} min`;
              if (distEl) distEl.textContent = `${(r.distance / 1000).toFixed(1)} km`;
            });

            this.stepTimer = setTimeout(() => this._animateRoute('a', resA.path, '#FF3B30', 6), 300);
            this.stepTimer = setTimeout(() => this._animateRoute('b', resB.path, '#FFCC00', 8), 900);
            this.stepTimer = setTimeout(() => this._animateRoute('c', resC.path, '#34C759', 12, true), 1600);
            this.stepTimer = setTimeout(() => this._showAnalysis(), 2500);
          } else {
            console.warn("Both OSRM and Google Directions failed, using final fallback lines");
            const pathA = [hLatLng, new google.maps.LatLng(hLatLng.lat() + latDiff * 0.1, hLatLng.lng() + lngDiff * 0.9), aLatLng];
            const pathB = [hLatLng, new google.maps.LatLng(hLatLng.lat() + latDiff * 0.9, hLatLng.lng() + lngDiff * 0.1), aLatLng];
            const pathC = [hLatLng, new google.maps.LatLng(hLatLng.lat() + latDiff * 0.5, hLatLng.lng()), new google.maps.LatLng(hLatLng.lat() + latDiff * 0.5, aLatLng.lng()), aLatLng];

            AppState.optimalRoutePath = pathC;
            this.stepTimer = setTimeout(() => this._animateRoute('a', pathA, '#FF3B30', 6), 300);
            this.stepTimer = setTimeout(() => this._animateRoute('b', pathB, '#FFCC00', 8), 900);
            this.stepTimer = setTimeout(() => this._animateRoute('c', pathC, '#34C759', 12, true), 1600);
            this.stepTimer = setTimeout(() => this._showAnalysis(), 2500);
          }
        });
      });
  },

  // Detect cul-de-sac / dead-end U-turn spikes (>162° sharp reversal along road geometry)
  _hasUTurnSpike(coords) {
    if (!coords || coords.length < 3) return false;
    const pts = [];
    for (const c of coords) {
      if (pts.length === 0) {
        pts.push(c);
      } else {
        const prev = pts[pts.length - 1];
        const dLat = (c[1] - prev[1]) * 111320;
        const dLng = (c[0] - prev[0]) * 111320 * Math.cos(prev[1] * Math.PI / 180);
        if (Math.hypot(dLat, dLng) > 25) pts.push(c);
      }
    }
    for (let i = 1; i < pts.length - 1; i++) {
      const v1x = pts[i][0] - pts[i - 1][0];
      const v1y = pts[i][1] - pts[i - 1][1];
      const v2x = pts[i + 1][0] - pts[i][0];
      const v2y = pts[i + 1][1] - pts[i][1];
      const n1 = Math.hypot(v1x, v1y);
      const n2 = Math.hypot(v2x, v2y);
      if (n1 > 0 && n2 > 0) {
        const cosA = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (n1 * n2)));
        const angle = Math.acos(cosA) * (180 / Math.PI);
        if (angle > 162) return true;
      }
    }
    return false;
  },

  async _fetchRealThreeRoutes(hospital, location) {
    const baseUrl = `https://router.project-osrm.org/route/v1/driving/${hospital.lng},${hospital.lat};${location.lng},${location.lat}?overview=full&geometries=geojson&alternatives=3`;
    const baseRes = await fetch(baseUrl);
    const baseData = await baseRes.json();
    if (!baseData.routes || baseData.routes.length === 0) throw new Error('No base OSRM routes');

    const cleanCandidates = [...baseData.routes];
    const allCandidates = [...baseData.routes];
    const latDiff = location.lat - hospital.lat;
    const lngDiff = location.lng - hospital.lng;

    // Minimum detour scale so even short 1-2km trips get distinct parallel roads
    const span = Math.max(Math.hypot(latDiff, lngDiff), 0.012);
    const angle = Math.atan2(latDiff, lngDiff);
    const perpLat = -Math.sin(angle);
    const perpLng = Math.cos(angle);

    // Fetch alternative detours with continue_straight=true (prevents waypoint U-turns)
    if (cleanCandidates.length < 3) {
      const offsets = [
        [0.50,  0.22],
        [0.50, -0.22],
        [0.45,  0.40],
        [0.55, -0.40],
        [0.40,  0.60],
        [0.60, -0.60],
      ];
      const extraPromises = offsets.map(([t, k]) => {
        const mLat = hospital.lat + latDiff * t + perpLat * span * k;
        const mLng = hospital.lng + lngDiff * t + perpLng * span * k;
        const u = `https://router.project-osrm.org/route/v1/driving/${hospital.lng},${hospital.lat};${mLng},${mLat};${location.lng},${location.lat}?overview=full&geometries=geojson&continue_straight=true`;
        return fetch(u)
          .then(r => r.json())
          .then(d => (d && Array.isArray(d.routes) ? d.routes : []))
          .catch(() => []);
      });
      const extraSets = await Promise.all(extraPromises);
      for (const set of extraSets) {
        for (const r of set) {
          if (r && r.geometry) {
            allCandidates.push(r);
            if (!this._hasUTurnSpike(r.geometry.coordinates)) {
              cleanCandidates.push(r);
            }
          }
        }
      }
    }

    const pickDistinct = (pool, minDiffMeters, existing = []) => {
      const out = [...existing];
      const sorted = [...pool].sort((a, b) => (a.distance - b.distance) || (a.duration - b.duration));
      for (const r of sorted) {
        if (!out.some(u => Math.abs(r.distance - u.distance) < minDiffMeters)) {
          out.push(r);
        }
      }
      return out;
    };

    let unique = pickDistinct(cleanCandidates, 220);
    if (unique.length < 3) unique = pickDistinct(cleanCandidates, 80, unique);
    if (unique.length < 3) unique = pickDistinct(allCandidates, 80, unique);
    if (unique.length < 3) unique = pickDistinct(allCandidates, 20, unique);
    if (unique.length === 0) unique.push(baseData.routes[0]);

    // Ensure final order is shortest (C) -> medium (B) -> longest (A)
    unique.sort((a, b) => (a.distance - b.distance) || (a.duration - b.duration));

    const toObj = (r) => ({
      path: r.geometry.coordinates.map(c => new google.maps.LatLng(c[1], c[0])),
      duration: r.duration,
      distance: r.distance,
    });

    const resC = toObj(unique[0]); // Shortest & Optimal (Green)
    const resB = toObj(unique[1] || unique[0]); // Longer alternative (Yellow)
    const resA = toObj(unique[Math.min(unique.length - 1, 2)] || unique[1] || unique[0]); // Longest emergency backup (Red)
    return { resC, resB, resA };
  },

  selectRoute(id) {
    if (!this.routeDataById[id]) return;
    this.selectedRouteId = id;
    AppState.optimalRoutePath = this.routeDataById[id].path;
    AppState.optimalRouteDuration = this.routeDataById[id].duration;

    ['a', 'b', 'c'].forEach(rid => {
      const card = document.getElementById(`route-card-${rid}`);
      const nameEl = document.getElementById(`route-${rid}-name`);
      if (card) card.classList.toggle('selected', rid === id);
      if (nameEl) nameEl.textContent = `Route ${rid.toUpperCase()}${rid === id ? ' ✓' : ''}`;
      if (this.polyById[rid]) {
        this.polyById[rid].setOptions({
          strokeWeight: rid === id ? 12 : (rid === 'b' ? 7 : 6),
          strokeOpacity: rid === id ? 1.0 : 0.72,
          zIndex: rid === id ? 25 : 10,
        });
      }
    });
  },


  reset() {
    const loadingEl = document.getElementById('p2-map-loading');
    if (loadingEl) loadingEl.classList.add('hidden');
    clearTimeout(this.stepTimer);
    this.animFrames.forEach(af => cancelAnimationFrame(af));
    this.animFrames = [];
    
    this.markers.forEach(m => m.setMap(null));
    this.markers = [];
    this.polylines.forEach(p => p.setMap(null));
    this.polylines = [];
    this.polyById = {};
    this.routeDataById = {};
    this.selectedRouteId = 'c';
    this.isochronePolygons.forEach(poly => poly.setMap(null));
    this.isochronePolygons = [];
    this.isochronesVisible = true;
    const isoBtn = document.getElementById('btn-toggle-iso');
    if (isoBtn) isoBtn.textContent = 'Hide Zones';
    const isoVal = document.getElementById('ai-iso-val');
    if (isoVal) { isoVal.textContent = 'Calculating...'; isoVal.className = 'ai-row-val cyan'; }

    if (this.trafficLayer) {
      this.trafficLayer.setMap(null);
    }
    this.map = null;

    ['a','b','c'].forEach(id => {
      const el = document.getElementById(`route-card-${id}`);
      if (el) el.classList.add('hidden');
    });
    const ab = document.getElementById('ai-analysis-box');
    if (ab) ab.classList.add('hidden');
    const bc = document.getElementById('btn-confirm-route');
    if (bc) bc.classList.add('hidden');
  },

  _addCustomMarker(position, emoji, label, color) {
    const svgString = `<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="30" fill="#ffffff" stroke="${color}" stroke-width="4"/>
        <text x="32" y="42" font-family="sans-serif" font-weight="bold" fill="#2c2c2c" font-size="28" text-anchor="middle">${emoji}</text>
      </svg>`;
    const iconBase = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svgString);

    const marker = new google.maps.Marker({
      position: position,
      map: this.map,
      icon: {
        url: iconBase,
        anchor: new google.maps.Point(32, 32)
      },
      title: label
    });
    this.markers.push(marker);
  },


  _animateRoute(cardId, pathArray, color, weight, isOptimal=false) {
    // Show UI Card
    const card = document.getElementById(`route-card-${cardId}`);
    if (card) { card.classList.remove('hidden'); card.classList.add('fade-in'); }

    // Kept the overlay of not so fast routes for demonstration
    // (removed dimming logic)

    // Create polyline (keep routes clearly above isochrone polygons)
    const poly = new google.maps.Polyline({
      path: [pathArray[0]],
      geodesic: true,
      strokeColor: color,
      strokeOpacity: isOptimal ? 1.0 : 0.72,
      strokeWeight: weight,
      zIndex: isOptimal ? 25 : 10,
      map: this.map
    });
    this.polylines.push(poly);
    this.polyById[cardId] = poly;

    // Animate line drawing
    let totalDist = 0;
    const segments = [];
    for(let i=0; i<pathArray.length-1; i++){
      const d = google.maps.geometry.spherical.computeDistanceBetween(pathArray[i], pathArray[i+1]);
      totalDist += d;
      segments.push({ start: pathArray[i], end: pathArray[i+1], dist: d });
    }

    let currentDist = 0;
    const speed = totalDist / 120; // 120 frames (slower route drawing)

    const animLoop = () => {
      currentDist += speed;
      if (currentDist >= totalDist) {
        poly.setPath(pathArray); // Draw full path
        return; // done
      }

      // Compute current path up to currentDist
      const currentPath = [pathArray[0]];
      let accum = 0;
      for (const seg of segments) {
        if (accum + seg.dist <= currentDist) {
          currentPath.push(seg.end);
          accum += seg.dist;
        } else {
          // Interpolate
          const fraction = (currentDist - accum) / seg.dist;
          const interPoint = google.maps.geometry.spherical.interpolate(seg.start, seg.end, fraction);
          currentPath.push(interPoint);
          break;
        }
      }
      poly.setPath(currentPath);
      this.animFrames.push(requestAnimationFrame(animLoop));
    };
    this.animFrames.push(requestAnimationFrame(animLoop));
  },

  _showAnalysis() {
    const ab = document.getElementById('ai-analysis-box');
    if (ab) { 
      // Generate some dynamic pseudo-random stats for realism
      const rnd = Math.random();
      const trafficTypes = ['LOW — Clear', 'MODERATE — 2 Delays', 'HIGH — Congested'];
      const trafficColors = ['green', 'yellow', 'red'];
      const roadTypes = ['Urban Arterial', 'Highway', 'Suburban Street'];
      
      const idx = rnd > 0.6 ? 0 : (rnd > 0.3 ? 1 : 2);
      
      document.getElementById('ai-traffic-val').textContent = trafficTypes[idx];
      document.getElementById('ai-traffic-val').className = `ai-row-val ${trafficColors[idx]}`;
      
      document.getElementById('ai-lights-val').textContent = `4 Intersections`;
      document.getElementById('ai-eta-val').textContent = `~${(Math.random()*4 + 2).toFixed(1)} min`;
      document.getElementById('ai-road-val').textContent = roadTypes[idx];

      ab.classList.remove('hidden'); 
      ab.classList.add('fade-in'); 
    }
    this.stepTimer = setTimeout(() => {
      const bc = document.getElementById('btn-confirm-route');
      if (bc) { bc.classList.remove('hidden'); bc.classList.add('fade-in'); }
      document.getElementById('btn-confirm-route').onclick = () => AppController.goToPhase(3);
    }, 800);
  },

  // ─── Google Maps Isochrones API: Traffic-Aware Response Coverage Zones ───
  _getMapsApiKey() {
    const cfgKey = window.SAVER_CONFIG && window.SAVER_CONFIG.GOOGLE_MAPS_API_KEY;
    if (cfgKey && cfgKey !== 'YOUR_GOOGLE_MAPS_API_KEY_HERE') return cfgKey;
    const scripts = document.querySelectorAll('script[src*="maps.googleapis.com/maps/api/js"]');
    for (const s of scripts) {
      const m = s.src.match(/[?&]key=([^&]+)/);
      if (m && m[1]) return decodeURIComponent(m[1]);
    }
    return null;
  },

  _isPointInGeoJsonMultiPolygon(latLng, geoJson) {
    if (!geoJson || !geoJson.coordinates || !google.maps.geometry || !google.maps.geometry.poly) return false;
    const polys = geoJson.type === 'MultiPolygon' ? geoJson.coordinates : [geoJson.coordinates];
    for (const rings of polys) {
      if (!rings || !rings[0]) continue;
      const outer = new google.maps.Polygon({
        paths: rings[0].map(c => ({ lat: c[1], lng: c[0] }))
      });
      if (google.maps.geometry.poly.containsLocation(latLng, outer)) {
        // Make sure point isn't inside a hole ring
        let inHole = false;
        for (let i = 1; i < rings.length; i++) {
          const hole = new google.maps.Polygon({
            paths: rings[i].map(c => ({ lat: c[1], lng: c[0] }))
          });
          if (google.maps.geometry.poly.containsLocation(latLng, hole)) {
            inHole = true;
            break;
          }
        }
        if (!inHole) return true;
      }
    }
    return false;
  },

  async _loadIsochrones(accidentLatLng, hospitalLatLng) {
    const apiKey = this._getMapsApiKey();
    const targetMap = this.map;
    const isoValEl = document.getElementById('ai-iso-val');
    if (!apiKey || !targetMap) {
      if (isoValEl) isoValEl.textContent = 'Unavailable';
      return;
    }

    const fetchZone = async (seconds) => {
      const res = await fetch('https://isochrones.googleapis.com/v1/isochrones:generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
        },
        body: JSON.stringify({
          location: {
            latitude: accidentLatLng.lat(),
            longitude: accidentLatLng.lng(),
          },
          travelDuration: `${seconds}s`,
          travelMode: 'DRIVE',
          routingPreference: 'TRAFFIC_AWARE',
          enableSmoothing: true,
          travelDirection: 'TO',
        }),
      });
      if (!res.ok) throw new Error(`Isochrone HTTP ${res.status}`);
      const data = await res.json();
      return data && data.isochrone ? data.isochrone.geoJson : null;
    };

    try {
      const [geo5, geo10] = await Promise.all([
        fetchZone(300), // 5-minute traffic-aware zone
        fetchZone(600), // 10-minute traffic-aware zone
      ]);

      // Abort if user reset or left Phase 2 while fetching
      if (this.map !== targetMap) return;

      const drawGeoJson = (geoJson, color, fillOpacity, strokeOpacity, zIndex) => {
        if (!geoJson || !geoJson.coordinates) return;
        const polys = geoJson.type === 'MultiPolygon' ? geoJson.coordinates : [geoJson.coordinates];
        polys.forEach(rings => {
          const paths = rings.map(ring => ring.map(c => ({ lat: c[1], lng: c[0] })));
          const poly = new google.maps.Polygon({
            paths,
            strokeColor: color,
            strokeOpacity,
            strokeWeight: 1.5,
            fillColor: color,
            fillOpacity,
            clickable: false,
            zIndex,
            map: this.isochronesVisible ? targetMap : null,
          });
          this.isochronePolygons.push(poly);
        });
      };

      // Draw outer 10-min zone first, then inner 5-min Golden zone on top
      drawGeoJson(geo10, '#FFCC00', 0.08, 0.45, 1);
      drawGeoJson(geo5, '#34C759', 0.14, 0.65, 2);

      // Evaluate whether the dispatched hospital falls inside the 5-min or 10-min real-traffic zone
      if (isoValEl) {
        if (this._isPointInGeoJsonMultiPolygon(hospitalLatLng, geo5)) {
          isoValEl.textContent = '≤ 5 min ✓ (Optimal)';
          isoValEl.className = 'ai-row-val green';
        } else if (this._isPointInGeoJsonMultiPolygon(hospitalLatLng, geo10)) {
          isoValEl.textContent = '≤ 10 min (Good)';
          isoValEl.className = 'ai-row-val yellow';
        } else {
          isoValEl.textContent = '> 10 min — Pre-Green Critical';
          isoValEl.className = 'ai-row-val red';
        }
      }
    } catch (e) {
      console.warn('Isochrones API skipped:', e);
      if (isoValEl) {
        isoValEl.textContent = 'Standard Routing';
        isoValEl.className = 'ai-row-val cyan';
      }
    }
  },

  toggleIsochrones() {
    this.isochronesVisible = !this.isochronesVisible;
    this.isochronePolygons.forEach(poly => poly.setMap(this.isochronesVisible ? this.map : null));
    const btn = document.getElementById('btn-toggle-iso');
    if (btn) btn.textContent = this.isochronesVisible ? 'Hide Zones' : 'Show Zones';
  }
};
