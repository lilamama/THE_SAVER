// =====================================================
// AmbulanceAI — Application State Machine
// =====================================================

// Polyfill for ctx.roundRect (older browsers)
if (!CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
    r = Math.min(r, w/2, h/2);
    this.beginPath();
    this.moveTo(x+r, y);
    this.lineTo(x+w-r, y);
    this.quadraticCurveTo(x+w, y, x+w, y+r);
    this.lineTo(x+w, y+h-r);
    this.quadraticCurveTo(x+w, y+h, x+w-r, y+h);
    this.lineTo(x+r, y+h);
    this.quadraticCurveTo(x, y+h, x, y+h-r);
    this.lineTo(x, y+r);
    this.quadraticCurveTo(x, y, x+r, y);
    this.closePath();
  };
}

const AppState = {
  currentPhase: 1,
  transcript: '',
  detectedLocation: null,   // { name, displayName, lat, lng }
  nearestHospital: null,    // { ...hospital, distance }
  conditions: [],
  dispatchStartTime: null,
};

const AppController = {

  init() {
    // Keyboard shortcut: Alt+1/2/3 for fast phase jump during demo
    document.addEventListener('keydown', (e) => {
      if (e.altKey && e.key === '1') this.goToPhase(1);
      if (e.altKey && e.key === '2') this.goToPhase(2);
      if (e.altKey && e.key === '3') this.goToPhase(3);
    });
  },

  goToPhase(n) {
    // Hide all phases
    document.querySelectorAll('.phase').forEach(el => el.classList.add('hidden'));
    // Show target
    document.getElementById(`phase-${n}`).classList.remove('hidden');
    AppState.currentPhase = n;

    // Update nav tabs
    document.querySelectorAll('.phase-tab').forEach((tab, i) => {
      tab.classList.remove('active', 'done');
      if (i + 1 === n) tab.classList.add('active');
      if (i + 1 < n)  tab.classList.add('done');
    });

    // Phase-specific init
    if (n === 2) {
      // Populate subtitle labels if present
      const hospital = AppState.nearestHospital;
      const location = AppState.detectedLocation;
      const p2Hosp = document.getElementById('p2-hospital');
      const p2Acc = document.getElementById('p2-accident');
      if (hospital && p2Hosp) p2Hosp.textContent = hospital.shortName;
      if (location && p2Acc) p2Acc.textContent = location.displayName;
      // Start map
      setTimeout(() => Phase2Controller.start(), 300);
    }

    if (n === 3) {
      setTimeout(() => Phase3Controller.start(), 300);
    }
  },

};

// Start app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  AppController.init();
  Phase1Controller.init();

  const performReset = () => {
    // Full reset
    AppState.transcript = '';
    AppState.detectedLocation = null;
    AppState.nearestHospital = null;
    AppState.conditions = [];
    Phase1Controller.reset();
    Phase2Controller.reset();
    Phase3Controller.reset();
    AppController.goToPhase(1);
  };

  document.getElementById('btn-replay').addEventListener('click', performReset);
  
  const globalResetBtn = document.getElementById('btn-global-reset');
  if (globalResetBtn) {
    globalResetBtn.addEventListener('click', performReset);
  }
});
