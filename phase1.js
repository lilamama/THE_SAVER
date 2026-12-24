// =====================================================
// AmbulanceAI — Phase 1: Voice-to-Text Call Center
// =====================================================

const Phase1Controller = {
  recognition: null,
  isListening: false,
  fullTranscript: '',
  callTimerInterval: null,
  callSeconds: 0,
  waveformBars: [],
  waveformInterval: null,
  extractionDebounce: null,
  audioContext: null,
  audioStream: null,
  audioSource: null,
  analyser: null,
  dataArray: null,
  visualizerAnimationId: null,

  init() {
    this._buildWaveform();
    this._initSpeech();

    document.getElementById('btn-answer').addEventListener('click', () => this.startCall());
    document.getElementById('btn-end-call').addEventListener('click', () => this.endCall());
    document.getElementById('btn-dispatch').addEventListener('click', () => this.dispatch());
    document.getElementById('btn-fallback-process').addEventListener('click', () => {
      const txt = document.getElementById('fallback-input').value.trim();
      if (txt) { this._processText(txt); }
    });
  },

  // ─── Scenario Playback ─────────────────
  playCustomScenario() {
    const el = document.getElementById('custom-scenario-text');
    const txt = el ? el.value.trim() : '';
    if (txt) {
      this.playScenario(txt);
    }
  },

  playScenario(idOrText) {
    this.reset();
    
    const scenarios = {
      1: "There has been a serious road accident near KLCC. A motorcyclist has been hit by a car. One victim is unconscious and bleeding heavily. Another has a broken leg. Please send an ambulance immediately.",
      2: "Emergency at Bukit Bintang junction. An elderly man has collapsed outside Pavilion. He is unresponsive and not breathing. We need an ambulance urgently.",
      3: "A child is choking and has stopped breathing near Sunway Pyramid. The child is unconscious. We need help right now at Sunway."
    };
    
    let text = typeof idOrText === 'number' ? scenarios[idOrText] : idOrText;
    if (!text) return;

    this._showState('active');
    document.getElementById('transcript-placeholder') && (document.getElementById('transcript-placeholder').style.display = 'none');
    document.getElementById('ai-status-text').textContent = 'Simulating speech...';
    document.getElementById('ai-dots').style.display = 'inline';
    
    this._startMockWaveform();
    
    // Start timer display
    this.callSeconds = 0;
    this.callTimerInterval = setInterval(() => {
      this.callSeconds++;
      const m = String(Math.floor(this.callSeconds / 60)).padStart(2, '0');
      const s = String(this.callSeconds % 60).padStart(2, '0');
      document.getElementById('call-timer').textContent = `${m}:${s}`;
    }, 1000);

    // Use Speech Synthesis
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // stop any ongoing speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-MY'; // or en-US
      utterance.rate = 0.95;
      
      const words = text.split(/\s+/);
      let wordIndex = 0;
      
      // Estimate 320ms per word
      const msPerWord = 320; 
      
      const interval = setInterval(() => {
        if (wordIndex < words.length) {
          const chunk = words.slice(0, wordIndex + 1).join(' ');
          this.fullTranscript = chunk;
          AppState.transcript = chunk;
          this._renderTranscript(chunk);
          this._debouncedExtract(chunk);
          wordIndex++;
        } else {
          clearInterval(interval);
        }
      }, msPerWord);

      utterance.onend = () => {
        clearInterval(interval);
        this.fullTranscript = text;
        AppState.transcript = text;
        this._renderTranscript(text);
        this.endCall();
      };
      
      window.speechSynthesis.speak(utterance);
    } else {
      // Fallback if no speech synthesis
      this.fullTranscript = text;
      AppState.transcript = text;
      this._renderTranscript(text);
      this.endCall();
    }
  },

  reset() {
    this.isListening = false;
    this.fullTranscript = '';
    this.callSeconds = 0;
    clearInterval(this.callTimerInterval);
    this._stopWaveform();

    // Reset UI states
    this._showState('idle');
    document.getElementById('btn-dispatch').classList.add('hidden');
    document.getElementById('dispatch-banner').classList.add('hidden');

    // Reset transcript
    const box = document.getElementById('transcript-box');
    box.innerHTML = `<div class="transcript-placeholder" id="transcript-placeholder">
      <div>
        <div style="font-size:1.8rem;margin-bottom:8px;">🎙️</div>
        <div>Waiting for incoming call...</div>
        <div style="font-size:0.75rem;margin-top:4px;color:var(--white40);">Words will appear here as you speak</div>
      </div></div>`;

    // Reset extraction panel & disambiguation/hospital selector
    ['location','conditions','firstaid','hospital','unit','time'].forEach(k => {
      const row = document.getElementById(`ext-${k}-row`);
      if (row) row.style.display = 'none';
    });
    const disambig = document.getElementById('disambiguation-panel');
    if (disambig) disambig.style.display = 'none';
    const hospContainer = document.getElementById('hospital-selection-container');
    if (hospContainer) { hospContainer.style.display = 'none'; hospContainer.innerHTML = ''; }
    const hospSelected = document.getElementById('hospital-selected-container');
    if (hospSelected) hospSelected.style.display = 'block';
    document.getElementById('ext-no-data').style.display = 'block';

    document.getElementById('ai-status-text').textContent = 'Awaiting call...';
    document.getElementById('ai-dots').style.display = 'none';
    document.getElementById('call-timer').textContent = '00:00';

    if (this.recognition) {
      try { this.recognition.stop(); } catch(e) {}
    }
  },

  // ─── Speech API Setup ────────────────────────────
  _initSpeech() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      console.warn('Web Speech API not supported');
      return;
    }

    this.recognition = new SR();
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = 'en-MY';   // Malaysian English (auto-fallbacks to en-US if unsupported)

    let interim = '';
    this.lastInterim = '';

    this.recognition.onresult = (event) => {
      interim = '';
      let newFinal = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          newFinal += t + ' ';
        } else {
          interim += t;
        }
      }
      if (newFinal) {
        this.fullTranscript += newFinal;
        AppState.transcript = this.fullTranscript;
      }
      this.lastInterim = interim;
      const combined = this.fullTranscript + interim;
      this._renderTranscript(combined);
      this._debouncedExtract(combined);
    };

    this.recognition.onerror = (event) => {
      console.error('SpeechRecognition error:', event.error);
      if (event.error === 'no-speech' || event.error === 'aborted') {
        // Harmless pauses — keep listening
        return;
      }
      if (event.error === 'language-not-supported' && this.recognition.lang !== 'en-US') {
        console.warn('en-MY not supported, falling back to en-US');
        this.recognition.lang = 'en-US';
        if (this.isListening) {
          try { this.recognition.start(); } catch(e) {}
        }
        return;
      }
      this.isListening = false;
      clearInterval(this.callTimerInterval);
      this._stopWaveform();
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        this._showFallback('Microphone permission denied or blocked. Please make sure you opened SAVER via <strong>http://localhost:8000</strong> (run START_SAVER.bat), click the lock/tune icon in the address bar, allow Microphone, and refresh.');
      } else if (event.error === 'audio-capture') {
        this._showFallback('No microphone detected. Please check Windows Sound Settings and ensure your microphone is connected and not used exclusively by another app.');
      } else if (event.error === 'network') {
        this._showFallback('Network error: Browser speech recognition requires an internet connection. Please check your Wi-Fi or use the Scenario Simulator below.');
      } else {
        this._showFallback(`Speech recognition error: <strong>${event.error}</strong>. Please use Chrome/Edge on http://localhost:8000 or use the Scenario Simulator below.`);
      }
    };

    this.recognition.onend = () => {
      if (this.isListening) {
        // Auto-restart to keep recognition running smoothly
        setTimeout(() => {
          if (this.isListening) {
            try { this.recognition.start(); } catch(e) {}
          }
        }, 150);
      }
    };
  },

  // ─── Waveform ────────────────────────────────────
  _buildWaveform() {
    const container = document.getElementById('waveform');
    container.innerHTML = '';
    this.waveformBars = [];
    for (let i = 0; i < 28; i++) {
      const bar = document.createElement('div');
      bar.className = 'waveform-bar';
      bar.style.height = '4px';
      container.appendChild(bar);
      this.waveformBars.push(bar);
    }
  },

  async _startWaveform() {
    this._stopWaveform(); // ensure cleanup of any previous session

    try {
      // Initialize AudioContext
      if (!this.audioContext) {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      // Request mic stream (with echo cancellation to avoid interfering with speech recognition)
      this.audioStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true }
      });
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 64; // Small fftSize since we only map 28 bars

      this.audioSource = this.audioContext.createMediaStreamSource(this.audioStream);
      this.audioSource.connect(this.analyser);

      const bufferLength = this.analyser.frequencyBinCount;
      this.dataArray = new Uint8Array(bufferLength);

      const update = () => {
        if (!this.analyser) return;
        this.analyser.getByteFrequencyData(this.dataArray);

        // Map frequency data to 28 bars
        // Since voice frequencies are concentrated in the lower range, we sample the lower 70% of bins
        const activeBinsRange = Math.floor(bufferLength * 0.7);

        this.waveformBars.forEach((bar, i) => {
          const binIndex = Math.min(
            Math.floor((i / this.waveformBars.length) * activeBinsRange),
            bufferLength - 1
          );
          const value = this.dataArray[binIndex]; // 0 - 255
          const percent = value / 255;
          // Apply a non-linear scaling (square root) to make the visual movement more dynamic at low volumes
          const scale = Math.sqrt(percent);
          const h = scale * 40 + 4; // Height from 4px (silence) up to 44px
          
          bar.style.height = h + 'px';
          bar.style.opacity = 0.4 + scale * 0.6;
        });

        this.visualizerAnimationId = requestAnimationFrame(update);
      };

      update();
    } catch (e) {
      console.warn("Failed to initialize Web Audio API visualizer, falling back to mock waveform:", e);
      this._startMockWaveform();
    }
  },

  _startMockWaveform() {
    clearInterval(this.waveformInterval);
    this.waveformInterval = setInterval(() => {
      this.waveformBars.forEach((bar, i) => {
        const h = Math.random() * 38 + 4;
        bar.style.height = h + 'px';
        bar.style.opacity = 0.4 + Math.random() * 0.6;
      });
    }, 90);
  },

  _stopWaveform() {
    // 1. Cancel animation loop
    if (this.visualizerAnimationId) {
      cancelAnimationFrame(this.visualizerAnimationId);
      this.visualizerAnimationId = null;
    }

    // 2. Stop microphone track streams to release browser mic icon
    if (this.audioStream) {
      this.audioStream.getTracks().forEach(track => track.stop());
      this.audioStream = null;
    }

    // 3. Disconnect audio source node
    if (this.audioSource) {
      this.audioSource.disconnect();
      this.audioSource = null;
    }

    this.analyser = null;
    this.dataArray = null;

    // 4. Clear mock visualizer timer
    clearInterval(this.waveformInterval);

    // 5. Reset bar heights in UI
    if (this.waveformBars && this.waveformBars.length > 0) {
      this.waveformBars.forEach(b => {
        b.style.height = '4px';
        b.style.opacity = '0.4';
      });
    }
  },

  // ─── State Display ───────────────────────────────
  _showState(state) {
    ['idle','active','ended','fallback'].forEach(s => {
      const el = document.getElementById(`state-${s}`);
      if (el) el.classList.toggle('hidden', s !== state);
    });
  },

  _showFallback(msg) {
    document.getElementById('speech-error-msg').innerHTML = msg;
    this._showState('fallback');
  },

  // ─── Call Control ────────────────────────────────
  startCall() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    if (window.location.protocol === 'file:') {
      this._showFallback('Microphone requires <strong>http://localhost:8000</strong>. Please double-click <strong>START_SAVER.bat</strong> to launch SAVER properly.');
      return;
    }

    // Check browser support first
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR || !this.recognition) {
      this._showFallback('Web Speech API is not supported in this browser. Please use Chrome or Edge for full demo.');
      return;
    }

    this.fullTranscript = '';
    this.lastInterim = '';
    AppState.transcript = '';

    this._showState('active');
    document.getElementById('transcript-placeholder') && (document.getElementById('transcript-placeholder').style.display = 'none');

    // Start timer
    this.callSeconds = 0;
    clearInterval(this.callTimerInterval);
    this.callTimerInterval = setInterval(() => {
      this.callSeconds++;
      const m = String(Math.floor(this.callSeconds / 60)).padStart(2, '0');
      const s = String(this.callSeconds % 60).padStart(2, '0');
      document.getElementById('call-timer').textContent = `${m}:${s}`;
    }, 1000);

    // Start AI status indicator
    document.getElementById('ai-status-text').textContent = 'Listening — speak now...';
    document.getElementById('ai-dots').style.display = 'inline';

    // Start recognition FIRST so it claims the mic cleanly
    const langSel = document.getElementById('voice-lang-select');
    if (langSel && langSel.value) {
      this.recognition.lang = langSel.value;
    }
    this.isListening = true;
    try {
      this.recognition.start();
    } catch (e) {
      if (e.name !== 'InvalidStateError') {
        console.error('Recognition start failed:', e);
        this.isListening = false;
        clearInterval(this.callTimerInterval);
        this._showFallback('Failed to start speech recognition. Please ensure microphone permission is granted, then refresh.');
        return;
      }
    }

    // Use non-intrusive waveform animation so SpeechRecognition keeps 100% exclusive mic access on Windows
    this._startMockWaveform();
  },

  endCall() {
    this.isListening = false;
    clearInterval(this.callTimerInterval);
    this._stopWaveform();

    try { this.recognition.stop(); } catch(e) {}

    this._showState('ended');
    document.getElementById('ai-status-text').textContent = 'Finalising extraction...';

    // Final extraction pass
    setTimeout(() => {
      const finalTxt = this.fullTranscript + ' ' + (this.lastInterim || '');
      this._processText(finalTxt);
    }, 600);
  },

  // ─── Text Processing & NLP ───────────────────────
  
  _waitForUserSelection(options) {
    return new Promise(resolve => {
      const panel = document.getElementById('disambiguation-panel');
      const list = document.getElementById('disambiguation-list');
      panel.style.display = 'block';
      list.innerHTML = '';
      
      options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'choice-card-btn';
        btn.textContent = opt;
        btn.onclick = () => {
          panel.style.display = 'none';
          resolve(opt);
        };
        list.appendChild(btn);
      });

      const manualBtn = document.createElement('button');
      manualBtn.className = 'choice-card-btn subtle';
      manualBtn.textContent = 'None of these (Use exact query)';
      manualBtn.onclick = () => {
        panel.style.display = 'none';
        resolve(null);
      };
      list.appendChild(manualBtn);
    });
  },

  // Read Google Maps API key from config.js or script tag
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

  // Check if coordinates are within Malaysia (Peninsula + Sabah + Sarawak)
  _isInMalaysia(lat, lng) {
    return lat >= 0.7 && lat <= 7.6 && lng >= 99.4 && lng <= 119.6;
  },

  // Build ordered candidate location queries from English, Malay, or Manglish text
  _extractLocationCandidates(text) {
    const cleanText = text.trim();
    const candidates = [];
    const addCandidate = (s) => {
      const v = (s || '').replace(/^[\s,.;:!?-]+|[\s,.;:!?-]+$/g, '').trim();
      if (v && v.length >= 2 && !candidates.some(c => c.toLowerCase() === v.toLowerCase())) {
        candidates.push(v);
      }
    };

    // 1. Phrase after English / Malay location prepositions
    const stopWords = '(?:\\.|,|;|!|\\?|\\band\\b|\\bdan\\b|\\bthe victim\\b|\\bvictim\\b|\\bsomeone\\b|\\bsomebody\\b|\\ba man\\b|\\ba woman\\b|\\ba child\\b|\\ban elderly\\b|\\bhe is\\b|\\bshe is\\b|\\bwe need\\b|\\bplease\\b|\\bsend\\b|\\bhelp\\b|\\bunconscious\\b|\\bunresponsive\\b|\\bbleeding\\b|\\bnot breathing\\b|\\bcollapsed\\b|\\bbroken\\b|\\bburn\\b|\\bchoking\\b|\\bmangsa\\b|\\bseorang\\b|\\bdia\\b|\\bmereka\\b|\\btolong\\b|\\bhantar\\b|\\bambulans\\b|\\bpengsan\\b|\\bberdarah\\b|\\btak bernafas\\b|\\bpatah\\b|\\bcedera\\b|\\bterbakar\\b|\\btercekik\\b|\\bkemalangan\\b|\\byang\\b|\\bsangat\\b|$)';
    const prepMatches = [
      new RegExp(`(?:\\bat\\b|\\bnear\\b|\\baround\\b|\\boutside\\b|\\bopposite\\b|\\bbeside\\b|\\bin front of\\b|\\bbehind\\b|\\balong\\b|\\bdi\\b|\\bdekat\\b|\\bberhampiran\\b|\\bdepan\\b|\\bbelakang\\b|\\bsebelah\\b|\\bsepanjang\\b)\\s+(.+?)${stopWords}`, 'i'),
      new RegExp(`\\bin\\s+(.+?)${stopWords}`, 'i'),
    ];
    for (const re of prepMatches) {
      const m = cleanText.match(re);
      if (m && m[1]) {
        const phrase = m[1].trim();
        // Skip generic non-location phrases like "in pain", "in shock", "at home"
        if (!/^(?:pain|shock|blood|danger|trouble|critical|serious|condition|home|here|there|sini|sana)$/i.test(phrase)) {
          addCandidate(phrase);
        }
      }
    }

    // 2. Strip common emergency/filler words when caller omits prepositions (e.g. "accident kolej matrikulasi kejuruteraan kedah victim unconscious")
    const stripped = cleanText
      .replace(/\b(there has been|there is|there's|a serious|serious|road accident|car crash|accident|emergency|help|please|send|an ambulance|ambulance|immediately|urgently|right now|victim|victims|someone|somebody|man|woman|child|baby|elderly|unconscious|unresponsive|bleeding|heavily|not breathing|broken leg|broken arm|broken|fracture|burn|burns|severe|choking|cardiac arrest|heart attack|stroke|collapsed|fainted|fell|near|around|at|outside|the|is|are|has|have|been|in|di|ada|kemalangan|eksiden|langgar|mangsa|orang|seorang|pengsan|tidak sedarkan diri|tak sedar|berdarah|patah|terbakar|tercekik|sakit dada|tolong|hantar|ambulans|segera|dekat|berhampiran)\b/gi, ' ')
      .replace(/[.,;!?]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (stripped.length >= 3) addCandidate(stripped);

    // 3. Raw full text as final fallback (Google Places handles full sentences very well)
    addCandidate(cleanText);
    return candidates;
  },

  // Primary location resolver: works across ALL of Malaysia (Malay, English, Manglish, schools, highways, rural areas)
  async _resolveLocation(text) {
    // 1. Fast path for specific built-in landmarks (ONLY if the phrase has no richer location modifier after at/near/di)
    const candidates = this._extractLocationCandidates(text);
    const primaryCandidate = candidates[0] || text;
    let location = null;

    // Only accept local landmark shortcut if it covers the primary location phrase closely
    // (Prevents e.g. "KLCC Starbucks Jalan Ampang" or "Chung Ling Butterworth, Penang" from being hijacked)
    const localHit = extractLocation(text);
    if (localHit && primaryCandidate.toLowerCase().length <= localHit.name.length + 6) {
      return localHit;
    }

    // 2. Strict short fuzzy match (only for short 1-3 word typo queries)
    location = fuzzyMatchLocation(primaryCandidate);
    if (location) return location;

    // 3. Google Places API (New) — best engine for ALL Malaysian English/Malay/Manglish place names
    document.getElementById('ai-status-text').textContent = 'Resolving exact location via Google Places...';
    let placesLib = null;
    if (typeof google !== 'undefined' && google.maps) {
      placesLib = google.maps.places || null;
      if ((!placesLib || !placesLib.Place) && typeof google.maps.importLibrary === 'function') {
        try { placesLib = await google.maps.importLibrary('places'); } catch (e) {}
      }
    }

    if (placesLib && placesLib.Place && typeof placesLib.Place.searchByText === 'function') {
      for (const query of candidates) {
        try {
          const { places } = await placesLib.Place.searchByText({
            textQuery: query,
            regionCode: 'my',
            fields: ['displayName', 'formattedAddress', 'location'],
            maxResultCount: 5,
          });
          if (places && places.length > 0) {
            // Prioritize results inside Malaysia
            const myPlaces = places.filter(r => r.location && this._isInMalaysia(r.location.lat(), r.location.lng()));
            const pool = myPlaces.length > 0 ? myPlaces : places;

            // Keep only genuinely distinct candidates (> 1.5 km apart) for disambiguation
            const distinct = [];
            for (const p of pool) {
              const plat = p.location.lat();
              const plng = p.location.lng();
              if (!distinct.some(d => haversineDistance(plat, plng, d.location.lat(), d.location.lng()) < 1.5)) {
                distinct.push(p);
              }
              if (distinct.length >= 3) break;
            }

            let bestMatch = distinct[0];
            if (distinct.length > 1) {
              const options = distinct.map(r => (r.displayName || '') + (r.formattedAddress ? ' (' + r.formattedAddress + ')' : ''));
              document.getElementById('ai-status-text').textContent = 'Waiting for user confirmation...';
              const selectedName = await this._waitForUserSelection(options);
              if (selectedName) {
                const idx = options.indexOf(selectedName);
                if (idx !== -1) bestMatch = distinct[idx];
              }
            }

            const locName = bestMatch.displayName || query;
            return {
              name: locName.toLowerCase(),
              displayName: locName,
              address: bestMatch.formattedAddress || '',
              lat: bestMatch.location.lat(),
              lng: bestMatch.location.lng(),
            };
          }
        } catch (e) {
          console.warn('Google Places (New) searchByText failed for query:', query, e);
        }
      }
    }

    // 3b. Direct Places API (New) REST fallback (works even if Maps JS SDK is blocked/errored)
    const apiKey = this._getMapsApiKey();
    if (apiKey) {
      for (const query of candidates) {
        try {
          const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Goog-Api-Key': apiKey,
              'X-Goog-FieldMask': 'places.displayName,places.formattedAddress,places.location',
            },
            body: JSON.stringify({
              textQuery: query,
              regionCode: 'MY',
              maxResultCount: 5,
            }),
          });
          if (!res.ok) continue;
          const data = await res.json();
          const places = data && data.places ? data.places : [];
          if (places.length > 0) {
            const myPlaces = places.filter(r => r.location && this._isInMalaysia(r.location.latitude, r.location.longitude));
            const pool = myPlaces.length > 0 ? myPlaces : places;
            const bestMatch = pool[0];
            const locName = (bestMatch.displayName && bestMatch.displayName.text) || query;
            return {
              name: locName.toLowerCase(),
              displayName: locName,
              address: bestMatch.formattedAddress || '',
              lat: bestMatch.location.latitude,
              lng: bestMatch.location.longitude,
            };
          }
        } catch (e) {
          console.warn('Places REST fallback failed:', e);
        }
      }
    }

    if (placesLib && placesLib.PlacesService) {
      // Legacy PlacesService fallback
      for (const query of candidates) {
        try {
          const hit = await new Promise((resolve) => {
            const tempDiv = document.createElement('div');
            const map = new google.maps.Map(tempDiv);
            const service = new placesLib.PlacesService(map);
            service.textSearch({ query: query, region: 'my' }, (results, status) => {
              if (status === placesLib.PlacesServiceStatus.OK && results && results.length > 0) {
                resolve(results[0]);
              } else {
                resolve(null);
              }
            });
          });
          if (hit) {
            return {
              name: hit.name.toLowerCase(),
              displayName: hit.name,
              address: hit.formatted_address || '',
              lat: hit.geometry.location.lat(),
              lng: hit.geometry.location.lng(),
            };
          }
        } catch (e) {
          console.warn('Legacy PlacesService failed:', e);
        }
      }
    }

    // 4. Free Open-Source Fallback: Nominatim (restricted to Malaysia) + Wikipedia typo assist
    document.getElementById('ai-status-text').textContent = 'Using OpenStreetMap fallback...';
    for (const query of candidates) {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&countrycodes=my&format=json&limit=3`);
        const data = await res.json();
        if (data && data.length > 0) {
          return {
            name: (data[0].name || query).toLowerCase(),
            displayName: data[0].name || data[0].display_name.split(',')[0],
            address: data[0].display_name || '',
            lat: parseFloat(data[0].lat),
            lng: parseFloat(data[0].lon),
          };
        }
      } catch (e) {
        console.warn('Nominatim fallback failed:', e);
      }
    }

    try {
      const wikiRes = await fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(primaryCandidate + ' Malaysia')}&utf8=&format=json&origin=*`);
      const wikiData = await wikiRes.json();
      if (wikiData.query && wikiData.query.search && wikiData.query.search.length > 0) {
        const corrected = wikiData.query.search[0].title;
        const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(corrected)}&countrycodes=my&format=json&limit=1`);
        const data = await res.json();
        if (data && data.length > 0) {
          return {
            name: corrected.toLowerCase(),
            displayName: corrected,
            address: data[0].display_name || '',
            lat: parseFloat(data[0].lat),
            lng: parseFloat(data[0].lon),
          };
        }
      }
    } catch (e) {
      console.warn('Wikipedia + Nominatim fallback failed:', e);
    }

    // Final safety fallback: local landmark match if any
    return localHit || null;
  },

  // Rank candidate hospitals by REAL road driving time/distance via OSRM Table API (solves island vs mainland, rivers, one-way roads!)
  async _rankHospitalsByRoad(origin, candidates) {
    if (!candidates || candidates.length === 0) return [];
    const pool = candidates.slice(0, 8);
    try {
      // Sources = candidate hospitals (0..n-1), Destination = accident site (n) — reflects actual ambulance travel time TO the scene
      const coords = pool.map(h => `${h.lng},${h.lat}`).join(';') + `;${origin.lng},${origin.lat}`;
      const destIdx = pool.length;
      const url = `https://router.project-osrm.org/table/v1/driving/${coords}?destinations=${destIdx}&annotations=duration,distance`;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);
      const data = await res.json();
      if (data.code === 'Ok' && Array.isArray(data.durations) && Array.isArray(data.distances)) {
        return pool.map((h, i) => {
          const durSec = data.durations[i] && typeof data.durations[i][0] === 'number' ? data.durations[i][0] : null;
          const distM = data.distances[i] && typeof data.distances[i][0] === 'number' ? data.distances[i][0] : null;
          return {
            ...h,
            distance: distM !== null ? distM / 1000 : h.distance,
            driveDurationSec: durSec,
            isRoadDistance: distM !== null,
          };
        }).sort((a, b) => {
          const da = a.driveDurationSec !== null ? a.driveDurationSec : Infinity;
          const db = b.driveDurationSec !== null ? b.driveDurationSec : Infinity;
          if (da !== db) return da - db;
          return a.distance - b.distance;
        });
      }
    } catch (e) {
      console.warn('OSRM Table ranking unavailable, falling back to straight-line distance:', e);
    }
    return [...pool].sort((a, b) => a.distance - b.distance);
  },

  // Nationwide emergency hospital finder with expanding search rings + quality tiers + real-road ranking
  async _findNearestHospitals(location) {
    // Hard reject: never dispatch ambulances from clinics, TCM, confinement, dental, vet, physio, OSH, etc.
    const rejectKeywords = [
      'baby', 'sitter', 'nanny', 'daycare', 'childcare', 'kindergarten', 'preschool', 'nursery', 'school',
      'convalescent', 'confinement', 'pantang', 'berpantang', 'home care', 'retirement', 'nursing home',
      'dentist', 'dental', 'gigi', 'pergigian',
      'vet ', 'veterinary', 'veterinar', 'animal', 'haiwan', 'pet ',
      'chinese', 'traditional', 'tcm', 'acupuncture', 'herb', 'herba', 'sinseh', 'tabib', 'urut',
      'pharmacy', 'farmasi', 'clinic', 'klinik', 'poliklinik',
      'optic', 'optik', 'eye', 'laser', 'vision', 'lasik', 'cermin mata',
      'tadika', 'taska', 'pusat jagaan',
      'physio', 'physic', 'physical', 'fisioterapi', 'osh', 'occupational',
      'rehab', 'rehabilitation', 'dialysis', 'hemodialisis', 'haemodialysis', 'hospice',
      'aesthetic', 'beauty', 'skin', 'derma', 'chiropractic', 'chiropractor',
      'massage', 'wellness', 'spa', 'therapy', 'therapist',
      'laboratory', 'makmal', 'pathlab', 'diagnostic', 'imaging', 'radiology', 'blood bank', 'tabung darah',
      'department', 'jabatan', 'ward', 'wad ', 'block ', 'blok ', 'wing ', 'parking',
      'canteen', 'cafeteria', 'surau', 'auditorium', 'library', 'hostel', 'asrama', 'kuarters',
      'pesakit luar', 'outpatient', 'day care', 'emergency room', 'a&e'
    ];
    // Tier 2 specialist-only (only used if fewer than 3 Tier 1 general/emergency hospitals exist)
    const specialistOnlyKeywords = ['cancer', 'kanser', 'mental', 'psychiatric', 'psikiatri', 'bahagia', 'kusta', 'leprosy', 'maternity', 'wanita', 'women', 'bersalin'];
    // Positive indicators of real acute/emergency hospitals in Malaysia
    const validHospitalKeywords = ['hospital', 'medical centre', 'medical center', 'pusat perubatan', 'specialist', 'pakar', 'kpj', 'pantai', 'gleneagles', 'columbia asia', 'sunway medical', 'prince court', 'island hospital', 'lam wah ee', 'loh guan lye', 'mahkota', 'regency', 'thomson', 'avisen', 'parkcity', 'sri kota'];

    const normalizeName = (s) => (s || '').toLowerCase().replace(/\b(hospital|medical|centre|center|specialist|pusat|perubatan|pakar|sdn|bhd|malaysia|penang|pulau pinang|kl|kuala lumpur)\b/g, '').replace(/[^a-z0-9]/g, '');

    let tier1 = [];
    let tier2 = [];

    const ingestPlaces = (places) => {
      if (!Array.isArray(places)) return;
      for (const r of places) {
        const name = (r.displayName || r.shortName || '').trim();
        const nm = name.toLowerCase();
        if (!name) continue;
        if (rejectKeywords.some(w => nm.includes(w))) continue;
        if (!validHospitalKeywords.some(w => nm.includes(w))) continue;
        const hlat = typeof r.location?.lat === 'function' ? r.location.lat() : r.lat;
        const hlng = typeof r.location?.lng === 'function' ? r.location.lng() : r.lng;
        if (typeof hlat !== 'number' || typeof hlng !== 'number') continue;

        const entry = {
          name: nm,
          shortName: name,
          lat: hlat,
          lng: hlng,
          distance: haversineDistance(location.lat, location.lng, hlat, hlng),
          address: r.formattedAddress || r.address || '',
          unit: r.unit || 'Ambulance Unit 01',
          phone: r.phone || '999',
        };

        if (specialistOnlyKeywords.some(w => nm.includes(w))) {
          tier2.push(entry);
        } else {
          tier1.push(entry);
        }
      }
    };

    const dedupeList = (list) => {
      const out = [];
      for (const h of [...list].sort((a, b) => a.distance - b.distance)) {
        const hKey = normalizeName(h.shortName);
        const dup = out.some(e => {
          const d = haversineDistance(e.lat, e.lng, h.lat, h.lng);
          if (d < 0.35) return true;
          const eKey = normalizeName(e.shortName);
          if (d < 1.2 && hKey && eKey && (hKey.includes(eKey) || eKey.includes(hKey))) return true;
          return false;
        });
        if (!dup) out.push(h);
      }
      return out;
    };

    // Always seed with nearby major Malaysian hospitals from HOSPITALS_DB (within 60 km) as safety net
    HOSPITALS_DB.forEach(h => {
      if (haversineDistance(location.lat, location.lng, h.lat, h.lng) <= 60) {
        ingestPlaces([{ ...h, displayName: h.name, formattedAddress: h.address }]);
      }
    });

    // Expanding search rings via Google Places API (New): REST primary (strict circle bias <= 50km) + JS SDK fallback
    const apiKey = this._getMapsApiKey();
    let apiAddedCount = 0;

    if (apiKey) {
      const rings = [
        { query: 'hospital emergency', radius: 15000 },
        { query: 'hospital', radius: 35000 },
        { query: 'hospital', radius: 50000 },
      ];
      for (const ring of rings) {
        try {
          const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Goog-Api-Key': apiKey,
              'X-Goog-FieldMask': 'places.displayName,places.formattedAddress,places.location',
            },
            body: JSON.stringify({
              textQuery: ring.query,
              regionCode: 'MY',
              maxResultCount: 15,
              locationBias: {
                circle: {
                  center: { latitude: location.lat, longitude: location.lng },
                  radius: Math.min(ring.radius, 50000),
                },
              },
            }),
          });
          if (res.ok) {
            const data = await res.json();
            if (data && Array.isArray(data.places) && data.places.length > 0) {
              const before = tier1.length;
              ingestPlaces(data.places.map(p => ({
                displayName: p.displayName ? p.displayName.text : '',
                formattedAddress: p.formattedAddress || '',
                lat: p.location ? p.location.latitude : null,
                lng: p.location ? p.location.longitude : null,
              })));
              apiAddedCount += (tier1.length - before);
            }
          }
        } catch (e) {
          console.warn('Hospital REST ring failed:', ring, e);
        }
        const uniqueT1 = dedupeList(tier1);
        if (uniqueT1.filter(h => h.distance <= ring.radius / 1000 * 1.25).length >= 4) break;
      }
    }

    // JS SDK fallback only if REST search didn't yield results
    if (apiAddedCount === 0) {
      let placesLib = null;
      if (typeof google !== 'undefined' && google.maps) {
        placesLib = google.maps.places || null;
        if ((!placesLib || !placesLib.Place) && typeof google.maps.importLibrary === 'function') {
          try { placesLib = await google.maps.importLibrary('places'); } catch (e) {}
        }
      }
      if (placesLib && placesLib.Place && typeof placesLib.Place.searchByText === 'function') {
        try {
          const { places } = await placesLib.Place.searchByText({
            textQuery: 'hospital emergency',
            regionCode: 'my',
            fields: ['displayName', 'formattedAddress', 'location'],
            locationBias: { lat: location.lat, lng: location.lng },
            maxResultCount: 15,
          });
          ingestPlaces(places);
        } catch (e) {
          console.warn('Hospital JS SDK fallback failed:', e);
        }
      }
    }

    // Merge Tier 1 (preferred) + Tier 2 fallback
    let candidates = dedupeList(tier1);
    if (candidates.length < 3) {
      candidates = dedupeList([...tier1, ...tier2]);
    }
    if (candidates.length === 0) {
      const fallback = findNearestHospital(location.lat, location.lng);
      return [{ ...fallback, unit: fallback.unit || 'Ambulance Unit 01', phone: fallback.phone || '999' }];
    }

    // Pre-select closest 8 by Haversine, then rank by REAL ambulance road driving time/distance via OSRM Table API!
    document.getElementById('ai-status-text').textContent = 'Calculating fastest ambulance road distance...';
    const topByRoad = await this._rankHospitalsByRoad(location, candidates.slice(0, 8));
    return topByRoad.slice(0, 3);
  },

  async _processText(text) {
    if (!text.trim()) {
      text = 'There has been a road accident near KLCC. Two victims, one is unconscious and bleeding heavily, another has a broken leg. Please send help immediately.';
      this._renderTranscript(text);
    }

    AppState.transcript = text;
    this.fullTranscript = text;

    const conditions = extractConditions(text);
    const location = await this._resolveLocation(text);

    if (location) {
      document.getElementById('ai-status-text').textContent = 'Locating fastest reachable hospitals...';
      const hospitalResults = await this._findNearestHospitals(location);

      let finalHospital = null;
      if (Array.isArray(hospitalResults) && hospitalResults.length > 0) {
        const container = document.getElementById('hospital-selection-container');
        const selectedContainer = document.getElementById('hospital-selected-container');
        if (container && selectedContainer && hospitalResults.length > 1) {
          container.style.display = 'flex';
          selectedContainer.style.display = 'none';

          AppState.detectedLocation = location;
          AppState.conditions = conditions;
          this._renderExtraction(location, { shortName: 'Selecting...', distance: 0 }, conditions);
          this._highlightTranscript(text, location, conditions);
          document.getElementById('ai-status-text').textContent = 'Please select a hospital...';

          finalHospital = await new Promise(resolve => {
            container.innerHTML = '';
            hospitalResults.forEach((h, idx) => {
              const btn = document.createElement('button');
              btn.className = 'choice-card-btn';
              const etaTag = typeof h.driveDurationSec === 'number' ? ` · ~${Math.max(1, Math.round(h.driveDurationSec / 60))} min` : '';
              const bestBadge = idx === 0 ? ' <span style="color:var(--green);font-size:0.68rem;font-weight:700;">★ FASTEST</span>' : '';
              btn.innerHTML = `<strong>${h.shortName}</strong>${bestBadge}<br><span style="font-size:0.74rem; color:var(--text-sub)">${h.distance.toFixed(1)} km${etaTag}</span>`;
              btn.onclick = () => {
                container.style.display = 'none';
                selectedContainer.style.display = 'block';
                resolve(h);
              };
              container.appendChild(btn);
            });
          });
        } else {
          finalHospital = hospitalResults[0];
        }
      }

      if (!finalHospital) {
        finalHospital = findNearestHospital(location.lat, location.lng);
      }
      if (!finalHospital.unit) finalHospital.unit = 'Ambulance Unit 01';
      if (!finalHospital.phone) finalHospital.phone = '999';

      AppState.detectedLocation = location;
      AppState.nearestHospital = finalHospital;
      AppState.conditions = conditions;
      this._renderExtraction(location, finalHospital, conditions);
      this._highlightTranscript(text, location, conditions);
    } else {
      // No location found — use fallback
      AppState.conditions = conditions;
      const defaultHospital = { ...HOSPITALS_DB[0], distance: 2.1 };
      AppState.nearestHospital = defaultHospital;
      AppState.detectedLocation = { name: 'unknown', displayName: 'Location Being Confirmed', lat: 3.1579, lng: 101.7116 };
      this._renderExtraction(AppState.detectedLocation, AppState.nearestHospital, conditions);
    }

    document.getElementById('ai-status-text').textContent = 'Extraction complete ✓';
    document.getElementById('ai-dots').style.display = 'none';
    document.getElementById('ext-no-data').style.display = 'none';

    // Show dispatch button
    setTimeout(() => {
      document.getElementById('btn-dispatch').classList.remove('hidden');
      document.getElementById('btn-dispatch').classList.add('slide-up');
    }, 400);
  },

  _debouncedExtract(text) {
    clearTimeout(this.extractionDebounce);
    this.extractionDebounce = setTimeout(() => {
      if (!text.trim()) return;
      const location = extractLocation(text);
      const conditions = extractConditions(text);
      if (location) {
        const hospital = findNearestHospital(location.lat, location.lng);
        AppState.detectedLocation = location;
        AppState.nearestHospital = hospital;
        AppState.conditions = conditions;
        this._renderExtraction(location, hospital, conditions);
        document.getElementById('ext-no-data').style.display = 'none';
      } else if (conditions.length > 0) {
        this._renderConditionsOnly(conditions);
      }
    }, 600);
  },

  // ─── Render helpers ──────────────────────────────
  _renderTranscript(text) {
    const box = document.getElementById('transcript-box');
    // Clear placeholder
    const placeholder = box.querySelector('.transcript-placeholder');
    if (placeholder) placeholder.remove();

    // Build word spans
    const words = text.split(/\s+/).filter(Boolean);
    let html = words.map(w => `<span class="word">${this._escapeHtml(w)} </span>`).join('');
    html += '<span class="transcript-cursor">|</span>';
    box.innerHTML = html;
    box.scrollTop = box.scrollHeight;
  },

  _highlightTranscript(text, location, conditions) {
    const box = document.getElementById('transcript-box');
    const words = text.split(/\s+/).filter(Boolean);
    const locationWords = new Set(location.name.toLowerCase().split(/\s+/));
    const conditionWords = new Set(
      conditions.flatMap(c => c.keywords || []).flatMap(k => k.split(/\s+/))
    );

    const spans = words.map(word => {
      const lower = word.toLowerCase().replace(/[^a-z]/g, '');
      let cls = 'word';
      if ([...locationWords].some(lw => lower.includes(lw) || lw.includes(lower) && lower.length > 2)) cls += ' loc-highlight';
      else if ([...conditionWords].some(cw => lower.includes(cw) || cw.includes(lower) && lower.length > 3)) cls += ' cond-highlight';
      return `<span class="${cls}">${this._escapeHtml(word)} </span>`;
    });

    box.innerHTML = spans.join('');
    box.scrollTop = box.scrollHeight;
  },

  _renderExtraction(location, hospital, conditions) {
    // Location
    document.getElementById('ext-location').textContent = location.displayName;
    document.getElementById('ext-location-row').style.display = 'block';

    // Conditions
    const condEl = document.getElementById('ext-conditions');
    condEl.innerHTML = '';
    conditions.forEach(c => {
      const badge = document.createElement('span');
      badge.className = `condition-badge ${c.severity}`;
      badge.textContent = c.label;
      condEl.appendChild(badge);
      condEl.appendChild(document.createElement('br'));
    });
    document.getElementById('ext-conditions-row').style.display = 'block';

    // First Aid Recommendation (dynamically driven by highest-priority detected condition protocols)
    const firstAidEl = document.getElementById('ext-firstaid');
    const firstAidRow = document.getElementById('ext-firstaid-row');
    if (firstAidEl && firstAidRow) {
      const protocolList = conditions.filter(c => c.firstAid);
      if (protocolList.length > 0) {
        let recommendation = protocolList[0].firstAid;
        // Combine second critical protocol if multiple critical emergencies co-occur (e.g. Unconscious + Severe Bleeding)
        if (protocolList.length > 1 && protocolList[1].severity === 'critical' && protocolList[1].firstAid !== recommendation) {
          recommendation = `${protocolList[0].firstAid} Additionally: ${protocolList[1].firstAid}`;
        }
        firstAidEl.innerHTML = `<div style="font-weight:600; font-size:0.85rem; color:var(--cyan); background:var(--cyan06); padding:8px 12px; border-radius:var(--r-sm); border-left: 3px solid var(--cyan); margin-top: 4px;">${this._escapeHtml(recommendation)}</div>`;
        firstAidRow.style.display = 'block';
      } else if (conditions.length > 0) {
        firstAidEl.innerHTML = `<div style="font-weight:600; font-size:0.85rem; color:var(--cyan); background:var(--cyan06); padding:8px 12px; border-radius:var(--r-sm); border-left: 3px solid var(--cyan); margin-top: 4px;">Standard Protocol: Dispatch unit immediately and secure the area.</div>`;
        firstAidRow.style.display = 'block';
      } else {
        firstAidRow.style.display = 'none';
      }
    }

    // Auto-sync visual Emergency Level badge based on highest detected severity
    const emBtns = document.querySelectorAll('.em-btn');
    if (emBtns && emBtns.length === 3 && conditions.length > 0) {
      const hasCritical = conditions.some(c => c.severity === 'critical');
      const hasWarning = conditions.some(c => c.severity === 'warning');
      const targetIdx = hasCritical ? 0 : (hasWarning ? 1 : 2);
      emBtns[targetIdx].click();
    }

    // Hospital
    document.getElementById('ext-hospital').textContent = hospital.shortName || hospital.name || 'Selecting...';
    const distText = typeof hospital.distance === 'number' && hospital.distance > 0 ? `${hospital.distance.toFixed(1)} km away` : '';
    const addrText = hospital.address ? ` · ${hospital.address}` : '';
    document.getElementById('ext-distance').textContent = distText + addrText;
    document.getElementById('ext-hospital-row').style.display = 'block';

    // Unit
    document.getElementById('ext-unit').textContent = hospital.unit;
    document.getElementById('ext-phone').textContent = hospital.phone;
    document.getElementById('ext-unit-row').style.display = 'block';

    // Timestamp
    document.getElementById('ext-time').textContent = new Date().toLocaleTimeString('en-MY', { hour12: false }) + ' — ' + new Date().toLocaleDateString('en-MY');
    document.getElementById('ext-time-row').style.display = 'block';

    document.getElementById('ext-no-data').style.display = 'none';
  },

  _renderConditionsOnly(conditions) {
    const condEl = document.getElementById('ext-conditions');
    condEl.innerHTML = '';
    conditions.forEach(c => {
      const badge = document.createElement('span');
      badge.className = `condition-badge ${c.severity}`;
      badge.textContent = c.label;
      condEl.appendChild(badge);
      condEl.appendChild(document.createElement('br'));
    });
    document.getElementById('ext-conditions-row').style.display = 'block';
    document.getElementById('ext-no-data').style.display = 'none';
  },

  _escapeHtml(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  },

  // ─── Dispatch ────────────────────────────────────
  dispatch() {
    const banner = document.getElementById('dispatch-banner');
    const sub = document.getElementById('dispatch-banner-sub');
    const hospital = AppState.nearestHospital;
    const location = AppState.detectedLocation;

    if (hospital && location) {
      sub.textContent = `Dispatching ${hospital.unit} from ${hospital.shortName} → ${location.displayName}`;
    }

    banner.classList.remove('hidden');
    banner.classList.add('fade-in');
    AppState.dispatchStartTime = Date.now();

    setTimeout(() => {
      banner.classList.add('hidden');
      AppController.goToPhase(2);
    }, 3000);
  },
};
