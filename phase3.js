// =====================================================
// AmbulanceAI — Phase 3: Traffic Light Sync & Ambulance
// =====================================================

const Phase3Controller = {
  map: null,
  ambulanceMarker: null,
  tlMarkers: [],
  animFrame: null,
  
  amb: {
    progress: 0,       // 0..1 along Route C
    speed: 0.0008,     // fraction per frame (slowed down)
    arrived: false,
  },

  tlStates: ['red', 'red', 'red', 'red'],
  tlClearedAt: [-1, -1, -1, -1],  
  PRE_GREEN: 0.12, // Progress fraction to pre-green

  _routeSegments: [],
  _totalRouteLen: 0,
  _routePath: null,
  _junctionFractions: [0.2, 0.45, 0.65, 0.85], // Progress fractions where TLs exist

  start() {
    this.reset();

    const hospital = AppState.nearestHospital || HOSPITALS_DB[0];
    const location = AppState.detectedLocation || { lat: 3.1579, lng: 101.7116 }; 

    const hLatLng = new google.maps.LatLng(hospital.lat, hospital.lng);
    const aLatLng = new google.maps.LatLng(location.lat, location.lng);

    this.map = new google.maps.Map(document.getElementById('sync-map'), {
      center: hLatLng,
      zoom: 14,
      styles: mapMujiStyle,
      disableDefaultUI: true,
      zoomControl: true,
    });

    const bounds = new google.maps.LatLngBounds();
    bounds.extend(hLatLng);
    bounds.extend(aLatLng);
    this.map.fitBounds(bounds, { padding: 80 });

    // Draw the optimal route path (Cyan)
    this._routePath = AppState.optimalRoutePath || [hLatLng, aLatLng];
    new google.maps.Polyline({
      path: this._routePath,
      geodesic: true,
      strokeColor: '#34C759',
      strokeOpacity: 0.9,
      strokeWeight: 10,
      map: this.map
    });

    // Add Start/End Markers
    this._addCustomMarker(hLatLng, 'H', hospital.shortName, '#5C6A58', 1.0);
    this._addCustomMarker(aLatLng, '!', location.displayName || 'Accident Site', '#7F0019', 1.0);

    // Build Route Metrics
    this._buildRouteSegments();

    // Create Ambulance Marker
    const ambSvg = `<svg width="72" height="72" viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg">
        <circle cx="36" cy="36" r="34" fill="rgba(127,0,25,0.1)"/>
        <circle cx="36" cy="36" r="24" fill="#ffffff" stroke="#7F0019" stroke-width="4"/>
        <text x="36" y="47" font-family="sans-serif" font-weight="bold" fill="#2c2c2c" font-size="32" text-anchor="middle">A</text>
      </svg>`;
    this.ambulanceMarker = new google.maps.Marker({
      position: this._routePath[0],
      map: this.map,
      icon: {
        url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(ambSvg),
        anchor: new google.maps.Point(36, 36)
      },
      zIndex: 999
    });

    // Create Traffic Light Markers
    this.tlMarkers = [];
    this._junctionFractions.forEach((f, i) => {
      const pos = this._routePos(f);
      const m = new google.maps.Marker({
        position: pos,
        map: this.map,
        icon: this._getTLIcon('red')
      });
      this.tlMarkers.push(m);
      this._setTLUI(i+1, 'red', 'Waiting');
    });

    // Reset UI
    document.getElementById('dash-status').textContent = 'EN ROUTE 🚨';
    document.getElementById('dash-status').style.color = 'var(--cyan)';
    document.getElementById('arrival-panel').classList.add('hidden');
    
    this._loop();
  },

  reset() {
    cancelAnimationFrame(this.animFrame);
    if (this.ambulanceMarker) this.ambulanceMarker.setMap(null);
    if (this.tlMarkers) this.tlMarkers.forEach(m => m.setMap(null));
    this.ambulanceMarker = null;
    this.tlMarkers = [];
    this.map = null;

    this.amb = { marker:null, progress:0, speed:0.0008, arrived:false };
    this.startTime = Date.now();
    this.tlStates = ['red','red','red','red'];
    this.tlClearedAt = [-1,-1,-1,-1];
    
    const ap = document.getElementById('arrival-panel');
    if (ap) ap.classList.add('hidden');
    for (let i = 1; i <= 4; i++) this._setTLUI(i, 'red', 'Waiting');
  },

  _buildRouteSegments() {
    let total = 0;
    this._routeSegments = [];
    for (let i = 0; i < this._routePath.length - 1; i++) {
      const len = google.maps.geometry.spherical.computeDistanceBetween(this._routePath[i], this._routePath[i+1]);
      this._routeSegments.push({ start: this._routePath[i], end: this._routePath[i+1], len: len, cumStart: total });
      total += len;
    }
    this._totalRouteLen = total;

    // Geographic Intersection Algorithm (Heading changes > 35 degrees)
    this._junctionFractions = [];
    let lastHeading = null;
    let lastJunctionDist = 0;
    const MIN_DIST = 150; // meters minimum between junctions

    let currDist = 0;
    for (let i = 0; i < this._routePath.length - 1; i++) {
      const heading = google.maps.geometry.spherical.computeHeading(this._routePath[i], this._routePath[i+1]);
      const len = this._routeSegments[i].len;
      
      if (lastHeading !== null) {
        let diff = Math.abs(heading - lastHeading);
        if (diff > 180) diff = 360 - diff;

        if (diff > 35 && (currDist - lastJunctionDist > MIN_DIST)) {
          this._junctionFractions.push(currDist / this._totalRouteLen);
          lastJunctionDist = currDist;
        }
      }
      
      lastHeading = heading;
      currDist += len;
    }

    // Ensure we have exactly 4 traffic lights to match the UI
    if (this._junctionFractions.length > 4) {
      // Pick the first 4 intersections found
      this._junctionFractions = this._junctionFractions.slice(0, 4);
    } else if (this._junctionFractions.length < 4) {
      // Pad with distance-based fractions if route is too straight
      const fallbacks = [0.25, 0.5, 0.75, 0.9];
      for (let f of fallbacks) {
        if (this._junctionFractions.length >= 4) break;
        // Only add fallback if it's not too close to existing ones
        if (!this._junctionFractions.some(existing => Math.abs(existing - f) < 0.1)) {
          this._junctionFractions.push(f);
        }
      }
      this._junctionFractions.sort((a,b) => a - b);
    }
  },

  _routePos(p) {

    if (p <= 0) return this._routePath[0];
    if (p >= 1) return this._routePath[this._routePath.length-1];
    const target = p * this._totalRouteLen;
    for (const seg of this._routeSegments) {
      if (target <= seg.cumStart + seg.len) {
        const fraction = (target - seg.cumStart) / seg.len;
        return google.maps.geometry.spherical.interpolate(seg.start, seg.end, fraction);
      }
    }
    return this._routePath[this._routePath.length-1];
  },

  _getTLIcon(state) {
    const color = state === 'red' ? '#7F0019' : '#5C6A58';
    const svgString = `<svg width="36" height="36" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
        <rect x="9" y="3" width="18" height="30" rx="6" fill="#ffffff" stroke="#e5e0d8" stroke-width="2"/>
        <circle cx="18" cy="11" r="5" fill="${state === 'red' ? color : 'rgba(0,0,0,0.05)'}"/>
        <circle cx="18" cy="25" r="5" fill="${state === 'green' ? color : 'rgba(0,0,0,0.05)'}"/>
      </svg>`;
    return {
      url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svgString),
      anchor: new google.maps.Point(18, 18)
    };
  },

  _addCustomMarker(position, emoji, label, color, opacity=1.0) {
    const svgString = `<svg width="52" height="52" viewBox="0 0 52 52" xmlns="http://www.w3.org/2000/svg">
        <circle cx="26" cy="26" r="24" fill="#ffffff" stroke="${color}" stroke-width="3" opacity="${opacity}"/>
        <text x="26" y="36" font-family="sans-serif" font-weight="bold" fill="#2c2c2c" font-size="28" text-anchor="middle" opacity="${opacity}">${emoji}</text>
      </svg>`;
    const iconBase = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svgString);
    new google.maps.Marker({
      position: position,
      map: this.map,
      icon: { url: iconBase, anchor: new google.maps.Point(26, 26) },
      title: label
    });
  },

  _loop() {
    this.animFrame = requestAnimationFrame(() => this._loop());
    if (!this.amb.arrived) {
      this._updateAmbulance();
      this._updateTrafficLights();
      this._updateDashboard();
    }
  },

  _updateAmbulance() {
    this.amb.progress = Math.min(1, this.amb.progress + this.amb.speed);
    
    const pos = this._routePos(this.amb.progress);
    this.ambulanceMarker.setPosition(pos);

    if (this.amb.progress >= 1 && !this.amb.arrived) {
      this.amb.arrived = true;
      this._onArrival();
    }
  },

  _updateTrafficLights() {
    const p = this.amb.progress;
    this._junctionFractions.forEach((jProgress, i) => {
      const dist = jProgress - p;
      if (this.tlStates[i] === 'cleared') return;

      if (dist <= this.PRE_GREEN && dist > 0) {
        if (this.tlStates[i] !== 'green') {
          this.tlStates[i] = 'green';
          this.tlMarkers[i].setIcon(this._getTLIcon('green'));
          this._setTLUI(i+1, 'green', 'SYNCED ✓ — Path Cleared');
        }
      }

      if (p >= jProgress + 0.05 && this.tlStates[i] === 'green') {
        this.tlStates[i] = 'cleared';
        this.tlClearedAt[i] = p;
        this._setTLUI(i+1, 'cleared', 'CLEARED ✓');
      }
    });
  },

  _setTLUI(num, state, text) {
    const r = document.getElementById(`tl${num}-r`);
    const y = document.getElementById(`tl${num}-y`);
    const g = document.getElementById(`tl${num}-g`);
    const s = document.getElementById(`tl${num}-status`);
    const item = document.getElementById(`tl-item-${num}`);
    if (!r) return;

    r.className = 'tl-light';
    y.className = 'tl-light';
    g.className = 'tl-light';

    if (state === 'red')     { r.className = 'tl-light red-on'; }
    if (state === 'green' || state === 'cleared')   { g.className = 'tl-light green-on'; }

    if (item) {
      item.classList.toggle('is-green', state === 'green');
      item.classList.toggle('is-cleared', state === 'cleared');
    }

    s.textContent = text;
    s.className = `tl-status-text ${state}`;
  },

  _updateDashboard() {
    const p = this.amb.progress;
    const remaining = Math.max(0, (this._totalRouteLen / 1000) * (1 - p)); // km
    const totalSec = AppState.optimalRouteDuration || 240; // Real ETA from routing API
    const etaSec = Math.max(0, Math.round(totalSec * (1 - p)));
    const etaM = Math.floor(etaSec / 60);
    const etaS = etaSec % 60;

    const speed = 65 + Math.round(10 * Math.sin(p * 20)); // Fake speed fluctuation
    document.getElementById('dash-speed').textContent = speed + ' km/h';
    document.getElementById('dash-eta').innerHTML = 
      `${String(etaM).padStart(2,'0')}:${String(etaS).padStart(2,'0')} <span style="font-size:1rem;color:var(--text-main)">min</span>`;
    document.getElementById('dash-dist').textContent = remaining.toFixed(2) + ' km';
  },

  _onArrival() {
    document.getElementById('dash-status').textContent = '🏥 ARRIVED';
    document.getElementById('dash-status').style.color = 'var(--green)';
    document.getElementById('dash-eta').textContent = '00:00';
    document.getElementById('dash-dist').textContent = '0.00 km';
    const timeEl = document.getElementById('arrival-time');
    if (timeEl) timeEl.textContent = `All 4 lights synced ✓`;

    document.getElementById('arrival-panel').classList.remove('hidden');
    document.getElementById('arrival-panel').classList.add('fade-in');
  }
};
