// =====================================================
// SAVER — Nationwide Hospital & Landmark Database
// =====================================================

const HOSPITALS_DB = [
  // Kuala Lumpur & Putrajaya
  { id:'hkl',      name:'Hospital Kuala Lumpur',            shortName:'HKL',                address:'Jalan Pahang, 50586 Kuala Lumpur',                lat:3.1685, lng:101.7033, unit:'AMB-KL-01',  phone:'03-2615 5555' },
  { id:'gleneagles',name:'Gleneagles Hospital KL',          shortName:'Gleneagles KL',      address:'Jalan Ampang, 50450 Kuala Lumpur',                lat:3.1594, lng:101.7253, unit:'AMB-KL-02',  phone:'03-4141 3000' },
  { id:'pcmc',     name:'Prince Court Medical Centre',      shortName:'PCMC',               address:'Jalan Kia Peng, 50450 Kuala Lumpur',              lat:3.1420, lng:101.7050, unit:'AMB-KL-03',  phone:'03-2160 0000' },
  { id:'tsh',      name:'Tung Shin Hospital',               shortName:'Tung Shin',          address:'Jalan Pudu, Kuala Lumpur',                        lat:3.1434, lng:101.7003, unit:'AMB-KL-11',  phone:'03-2037 2288' },
  { id:'pmc',      name:'Pantai Medical Centre',            shortName:'PMC',                address:'Jalan Bukit Pantai, Bangsar',                     lat:3.1137, lng:101.6763, unit:'AMB-BS-07',  phone:'03-2296 0888' },
  { id:'hputra',   name:'Hospital Putrajaya',               shortName:'H.Putrajaya',        address:'Jalan P9, Presint 7, Putrajaya',                  lat:2.9283, lng:101.6893, unit:'AMB-PTJ-12', phone:'03-8312 4200' },

  // Selangor
  { id:'sunmed',   name:'Sunway Medical Centre',            shortName:'SunMed',             address:'Jalan Lagoon Selatan, Sunway',                    lat:3.0728, lng:101.6028, unit:'AMB-SW-04',  phone:'03-7491 9191' },
  { id:'sdmc',     name:'Subang Jaya Medical Centre',       shortName:'SJMC',               address:'Jalan SS12/1A, Subang Jaya',                      lat:3.0801, lng:101.5769, unit:'AMB-SB-05',  phone:'03-5639 1212' },
  { id:'ummc',     name:'Univ. Malaya Medical Centre',      shortName:'UMMC',               address:'Jalan Prof. Diraja Ungku Aziz, PJ',               lat:3.1202, lng:101.6537, unit:'AMB-PJ-06',  phone:'03-7949 2333' },
  { id:'hsa',      name:'Hospital Shah Alam',               shortName:'HSA',                address:'Persiaran Kayangan, Shah Alam',                   lat:3.0838, lng:101.5347, unit:'AMB-SA-08',  phone:'03-5522 3333' },
  { id:'hsd',      name:'Hospital Serdang',                 shortName:'HSD',                address:'Jalan Puchong, Serdang',                          lat:3.0204, lng:101.7167, unit:'AMB-SD-09',  phone:'03-8947 5555' },
  { id:'hamp',     name:'Hospital Ampang',                  shortName:'H.Ampang',           address:'Jalan Mewah Utara, Ampang',                       lat:3.1571, lng:101.7701, unit:'AMB-AMP-10', phone:'03-4270 0488' },
  { id:'kpj_ds',   name:'KPJ Damansara Specialist',         shortName:'KPJ Damansara',      address:'Jalan Dungun, Damansara Heights',                 lat:3.1486, lng:101.6517, unit:'AMB-DS-13',  phone:'03-7718 3000' },
  { id:'htar',     name:'Hospital Tengku Ampuan Rahimah',   shortName:'HTAR Klang',         address:'Jalan Langat, Klang, Selangor',                   lat:3.0191, lng:101.4397, unit:'AMB-KLG-16', phone:'03-3375 7000' },
  { id:'hsb',      name:'Hospital Sungai Buloh',            shortName:'H.Sungai Buloh',     address:'Jalan Hospital, Sungai Buloh, Selangor',          lat:3.2191, lng:101.5844, unit:'AMB-SGB-17', phone:'03-6145 4333' },
  { id:'hsel',     name:'Hospital Selayang',                shortName:'H.Selayang',         address:'Lebuhraya Selayang-Kepong, Batu Caves',           lat:3.2435, lng:101.6461, unit:'AMB-SLY-18', phone:'03-6126 3333' },

  // Penang (Island + Mainland Seberang Perai)
  { id:'pgh',      name:'Penang General Hospital',          shortName:'PGH',                address:'Jalan Residensi, George Town, Penang',            lat:5.4168, lng:100.3113, unit:'AMB-PNG-14', phone:'04-222 5333' },
  { id:'hsb_jawi', name:'Hospital Sungai Bakap',            shortName:'H.Sungai Bakap',     address:'Jalan Besar Sungai Bakap, Sungai Jawi, Penang',   lat:5.2193, lng:100.4972, unit:'AMB-SPS-18', phone:'04-582 4333' },
  { id:'ca_bk',    name:'Columbia Asia Hospital Batu Kawan',shortName:'Columbia Batu Kawan',address:'Bandar Cassia, Batu Kawan, Simpang Ampat, Penang',lat:5.2395, lng:100.4365, unit:'AMB-BK-19',  phone:'04-510 9999' },
  { id:'hsj',      name:'Hospital Seberang Jaya',           shortName:'H.Seberang Jaya',    address:'Jalan Tun Hussein Onn, Seberang Jaya, Perai',     lat:5.3949, lng:100.4081, unit:'AMB-SPT-19', phone:'04-382 7333' },
  { id:'bagan',    name:'Bagan Specialist Centre',          shortName:'Bagan Specialist',   address:'Jalan Bagan 1, Butterworth, Penang',              lat:5.4104, lng:100.3859, unit:'AMB-BTW-20', phone:'04-371 0000' },
  { id:'sunmed_pg',name:'Sunway Medical Centre Penang',     shortName:'SunMed Penang',      address:'Pusat Bandar Seberang Jaya, Perai, Penang',       lat:5.3956, lng:100.3969, unit:'AMB-SPT-21', phone:'04-373 9191' },
  { id:'hbm',      name:'Hospital Bukit Mertajam',          shortName:'H.Bukit Mertajam',   address:'Jalan Kulim, Bukit Mertajam, Penang',             lat:5.3598, lng:100.4647, unit:'AMB-BM-22',  phone:'04-538 3333' },
  { id:'hkb_pg',   name:'Hospital Kepala Batas',            shortName:'H.Kepala Batas',     address:'Jalan Bertam 2, Kepala Batas, Penang',            lat:5.5119, lng:100.4366, unit:'AMB-SPU-23', phone:'04-579 3333' },

  // Perak
  { id:'hpb',      name:'Hospital Parit Buntar',            shortName:'H.Parit Buntar',     address:'Jalan Bagan Serai, Parit Buntar, Perak',          lat:5.0894, lng:100.4889, unit:'AMB-PRK-29', phone:'05-716 3333' },

  // Kedah & Perlis
  { id:'hpendang', name:'Hospital Pendang',                 shortName:'H.Pendang',          address:'Kampung Manggol Pauh, Pendang, Kedah',            lat:5.9767, lng:100.4845, unit:'AMB-KDH-24', phone:'04-758 1000' },
  { id:'hsah',     name:'Hospital Sultan Abdul Halim',      shortName:'HSAH Sungai Petani', address:'Bandar Amanjaya, Sungai Petani, Kedah',           lat:5.6686, lng:100.5164, unit:'AMB-KDH-25', phone:'04-445 7333' },
  { id:'hsb_kdh',  name:'Hospital Sultanah Bahiyah',        shortName:'HSB Alor Setar',     address:'Km 6, Jalan Langgar, Alor Setar, Kedah',          lat:6.1496, lng:100.4069, unit:'AMB-KDH-26', phone:'04-740 6233' },
  { id:'hyan',     name:'Hospital Yan',                     shortName:'H.Yan',              address:'Jalan Yan, Yan, Kedah',                           lat:5.8206, lng:100.3845, unit:'AMB-KDH-27', phone:'04-465 5333' },
  { id:'hkulim',   name:'Hospital Kulim',                   shortName:'H.Kulim',            address:'Jalan Hospital, Kulim, Kedah',                    lat:5.3679, lng:100.5761, unit:'AMB-KDH-28', phone:'04-427 2733' },
  { id:'htf',      name:'Hospital Tuanku Fauziah',          shortName:'HTF Kangar',         address:'Jalan Tun Abdul Razak, Kangar, Perlis',           lat:6.4408, lng:100.1916, unit:'AMB-PLS-29', phone:'04-973 8000' },

  // Perak
  { id:'hrpb',     name:'Hospital Raja Permaisuri Bainun',  shortName:'HRPB Ipoh',          address:'Jalan Raja Ashman Shah, Ipoh, Perak',             lat:4.6038, lng:101.0901, unit:'AMB-PRK-30', phone:'05-208 5000' },
  { id:'htaiping', name:'Hospital Taiping',                 shortName:'H.Taiping',          address:'Jalan Taming Sari, Taiping, Perak',               lat:4.8559, lng:100.7376, unit:'AMB-PRK-31', phone:'05-820 4000' },

  // Negeri Sembilan & Melaka
  { id:'htj',      name:'Hospital Tuanku Jaafar',           shortName:'HTJ Seremban',       address:'Jalan Rasah, Seremban, Negeri Sembilan',          lat:2.7082, lng:101.9465, unit:'AMB-NS-32',  phone:'06-768 4000' },
  { id:'hmelaka',  name:'Hospital Melaka',                  shortName:'H.Melaka',           address:'Jalan Mufti Haji Khalil, Melaka',                 lat:2.2179, lng:102.2610, unit:'AMB-MLK-33', phone:'06-289 2344' },

  // Johor
  { id:'hsi',      name:'Hospital Sultan Ismail',           shortName:'HSI Johor Bahru',    address:'Jalan Mutiara Emas Utama, Johor Bahru',           lat:1.5468, lng:103.7908, unit:'AMB-JB-15',  phone:'07-356 5000' },
  { id:'hsa_jb',   name:'Hospital Sultanah Aminah',         shortName:'HSA Johor Bahru',    address:'Jalan Persiaran Abu Bakar Sultan, JB',            lat:1.4586, lng:103.7460, unit:'AMB-JB-34',  phone:'07-225 7000' },

  // East Coast (Pahang, Terengganu, Kelantan)
  { id:'htaa',     name:'Hospital Tengku Ampuan Afzan',     shortName:'HTAA Kuantan',       address:'Jalan Tanah Putih, Kuantan, Pahang',              lat:3.8007, lng:103.3219, unit:'AMB-PHG-35', phone:'09-557 2222' },
  { id:'hsnz',     name:'Hospital Sultanah Nur Zahirah',    shortName:'HSNZ K.Terengganu',  address:'Jalan Sultan Mahmud, Kuala Terengganu',           lat:5.3249, lng:103.1519, unit:'AMB-TRG-36', phone:'09-621 2121' },
  { id:'hrpz',     name:'Hospital Raja Perempuan Zainab II',shortName:'HRPZ II Kota Bharu', address:'Jalan Hospital, Kota Bharu, Kelantan',            lat:6.1252, lng:102.2463, unit:'AMB-KEL-37', phone:'09-745 2000' },

  // Sarawak & Sabah
  { id:'hus',      name:'Sarawak General Hospital',         shortName:'SGH Kuching',        address:'Jalan Hospital, Kuching, Sarawak',                lat:1.5429, lng:110.3389, unit:'AMB-SWK-38', phone:'082-276 666' },
  { id:'hmiri',    name:'Hospital Miri',                    shortName:'H.Miri',             address:'Jalan Cahaya, Miri, Sarawak',                     lat:4.3672, lng:113.9980, unit:'AMB-SWK-39', phone:'085-420 033' },
  { id:'hqe',      name:'Queen Elizabeth Hospital',         shortName:'QEH Kota Kinabalu',  address:'Jalan Penampang, Kota Kinabalu, Sabah',           lat:5.9598, lng:116.0604, unit:'AMB-SBH-40', phone:'088-517 555' },
  { id:'hduk',     name:'Hospital Duchess of Kent',         shortName:'HDOK Sandakan',      address:'Jalan Utara, Sandakan, Sabah',                    lat:5.8505, lng:118.0815, unit:'AMB-SBH-41', phone:'089-248 600' },
];

// Specific high-confidence demo landmarks ONLY
// (Do NOT add broad city/state names like "penang", "kedah", "ampang", "airport", "petronas"
//  because they hijack specific place queries like "Chung Ling Butterworth, Penang"!)
const LANDMARKS_DB = [
  // KL City Centre
  { name:'klcc',                 displayName:'KLCC',                      lat:3.1579, lng:101.7116 },
  { name:'petronas twin towers', displayName:'Petronas Twin Towers',      lat:3.1579, lng:101.7116 },
  { name:'twin towers',          displayName:'Petronas Twin Towers',      lat:3.1579, lng:101.7116 },
  { name:'suria klcc',           displayName:'Suria KLCC',                lat:3.1579, lng:101.7116 },
  // Bukit Bintang
  { name:'bukit bintang',        displayName:'Bukit Bintang',             lat:3.1466, lng:101.7101 },
  { name:'pavilion kl',          displayName:'Pavilion KL',               lat:3.1488, lng:101.7135 },
  { name:'pavilion',             displayName:'Pavilion KL',               lat:3.1488, lng:101.7135 },
  { name:'berjaya times square', displayName:'Berjaya Times Square',      lat:3.1421, lng:101.7111 },
  { name:'lot 10',               displayName:'Lot 10',                    lat:3.1490, lng:101.7106 },
  { name:'starhill gallery',     displayName:'Starhill Gallery',          lat:3.1482, lng:101.7116 },
  // Key KL Landmarks
  { name:'kl sentral',           displayName:'KL Sentral',                lat:3.1336, lng:101.6864 },
  { name:'dataran merdeka',      displayName:'Dataran Merdeka',           lat:3.1488, lng:101.6943 },
  { name:'kl tower',             displayName:'KL Tower',                  lat:3.1530, lng:101.7037 },
  { name:'menara kl',            displayName:'Menara KL',                 lat:3.1530, lng:101.7037 },
  { name:'mid valley',           displayName:'Mid Valley Megamall',       lat:3.1184, lng:101.6764 },
  { name:'midvalley',            displayName:'Mid Valley Megamall',       lat:3.1184, lng:101.6764 },
  { name:'the gardens mall',     displayName:'The Gardens Mall',          lat:3.1182, lng:101.6770 },
  { name:'petaling street',      displayName:'Petaling Street',           lat:3.1424, lng:101.6960 },
  // Sunway / PJ / Subang
  { name:'sunway pyramid',       displayName:'Sunway Pyramid',            lat:3.0727, lng:101.6053 },
  { name:'sunway lagoon',        displayName:'Sunway Lagoon',             lat:3.0727, lng:101.6053 },
  { name:'one utama',            displayName:'1 Utama Shopping Centre',   lat:3.1498, lng:101.6150 },
  { name:'1 utama',              displayName:'1 Utama Shopping Centre',   lat:3.1498, lng:101.6150 },
  { name:'ikea damansara',       displayName:'IKEA Damansara',            lat:3.1573, lng:101.6124 },
  { name:'klia',                 displayName:'KLIA / KL Airport',         lat:2.7455, lng:101.7097 },
  { name:'klia2',                displayName:'KLIA Terminal 2',           lat:2.7443, lng:101.6860 },
  { name:'genting highlands',    displayName:'Genting Highlands',         lat:3.4231, lng:101.7935 },
  // Penang
  { name:'gurney drive',         displayName:'Gurney Drive, Penang',      lat:5.4375, lng:100.3119 },
  { name:'batu ferringhi',       displayName:'Batu Ferringhi, Penang',    lat:5.4718, lng:100.2390 },
];

// Escape string safely for RegExp
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ─── Haversine distance (returns km) ──────────────────────────
function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ─── Find nearest hospital (offline fallback) ─────────────────
function findNearestHospital(lat, lng) {
  let nearest = null, minDist = Infinity;
  HOSPITALS_DB.forEach(h => {
    const d = haversineDistance(lat, lng, h.lat, h.lng);
    if (d < minDist) { minDist = d; nearest = { ...h, distance: d }; }
  });
  return nearest;
}

// ─── Extract specific built-in landmark using word boundaries ─
function extractLocation(text) {
  const lower = text.toLowerCase();
  let best = null, bestScore = 0;
  const sorted = [...LANDMARKS_DB].sort((a, b) => b.name.length - a.name.length);
  for (const lm of sorted) {
    const re = new RegExp(`(?:^|[^a-z0-9])${escapeRegex(lm.name)}(?:$|[^a-z0-9])`, 'i');
    if (re.test(lower) && lm.name.length > bestScore) {
      bestScore = lm.name.length;
      best = lm;
    }
  }
  return best;
}

// ─── Levenshtein Distance & Strict Fuzzy Match ────────────────
function levenshtein(a, b) {
  const m = [], l1 = a.length, l2 = b.length;
  for (let i = 0; i <= l1; i++) m[i] = [i];
  for (let j = 0; j <= l2; j++) m[0][j] = j;
  for (let i = 1; i <= l1; i++) {
    for (let j = 1; j <= l2; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + cost);
    }
  }
  return m[l1][l2];
}

function fuzzyMatchLocation(query) {
  const lowerQuery = query.toLowerCase().trim();
  // Never fuzzy-match long/multi-word phrases (let Google Places API handle them accurately)
  if (!lowerQuery || lowerQuery.length < 4 || lowerQuery.split(/\s+/).length > 3) return null;

  let best = null, bestDist = Infinity;
  LANDMARKS_DB.forEach(lm => {
    const lmName = lm.name.toLowerCase();
    const dist = levenshtein(lowerQuery, lmName);
    const maxAllowed = Math.min(2, Math.floor(lmName.length / 4));
    if (maxAllowed >= 1 && dist <= maxAllowed && dist < bestDist) {
      bestDist = dist;
      best = lm;
    }
  });
  return best;
}

// ─── Intelligent Multi-Layer Medical Condition & Triage Engine (EN + BM) ───
const MEDICAL_PROFILES = [
  {
    id: 'cardiac',
    priority: 100,
    severity: 'critical',
    label: 'Cardiac Emergency / Arrest',
    firstAid: 'Start CPR immediately if unresponsive/not breathing. Dispatching AED. Loosen tight clothing and keep patient supine.',
    patterns: [
      /\b(heart\s+attack|cardiac\s+arrest|cardiac\s+a\s*rest|chest\s+pain|chest\s+tightness|myocardial|angina|palpitations)\b/i,
      /\b(serangan\s+jantung|sakit\s+dada|sesak\s+dada|jantung\s+terhenti|masalah\s+jantung)\b/i,
    ],
    fuzzyTerms: ['cardiac', 'angina', 'palpitations', 'jantung'],
    keywords: ['heart', 'cardiac', 'chest pain', 'chest tightness', 'serangan jantung', 'sakit dada', 'jantung'],
  },
  {
    id: 'unconscious',
    priority: 98,
    severity: 'critical',
    label: 'CRITICAL — Unconscious / Unresponsive',
    firstAid: 'Check breathing and pulse. Place in recovery position if breathing; begin CPR immediately if not breathing.',
    patterns: [
      /\b(unconscious|unresponsive|not\s+responding|not\s+breathing|no\s+pulse|stopped\s+breathing|not\s+waking\s+up|passed\s+out|fainted|blacked\s+out|coma)\b/i,
      /\b(pengsan|tidak\s+sedarkan\s+diri|tak\s+sedar|tidak\s+sedar|tak\s+bernafas|tidak\s+bernafas|tiada\s+nadi|pitam)\b/i,
    ],
    fuzzyTerms: ['unconscious', 'unresponsive', 'pengsan'],
    keywords: ['unconscious', 'unresponsive', 'not breathing', 'no pulse', 'fainted', 'passed out', 'pengsan', 'tidak sedarkan diri', 'tak sedar', 'tak bernafas'],
  },
  {
    id: 'choking',
    priority: 96,
    severity: 'critical',
    label: 'Airway Obstruction / Choking',
    firstAid: 'Perform Heimlich maneuver (abdominal thrusts) immediately if conscious; clear visible airway and start CPR if unconscious.',
    patterns: [
      /\b(choking|choked|choke|suffocating|suffocate|airway\s+obstruction|cant\s+swallow|can't\s+swallow|stuck\s+in\s+throat)\b/i,
      /\b(tercekik|tersekat\s+tekak|saluran\s+nafas\s+tersumbat)\b/i,
    ],
    fuzzyTerms: ['choking', 'suffocating', 'tercekik'],
    keywords: ['choking', 'choked', 'suffocating', 'airway', 'tercekik'],
  },
  {
    id: 'drowning',
    priority: 95,
    severity: 'critical',
    label: 'Drowning / Submersion',
    firstAid: 'Remove victim from water safely. Check breathing, clear airway, and start rescue breathing / CPR immediately if unresponsive.',
    patterns: [
      /\b(drowning|drowned|near\s+drowning|fell\s+into\s+(?:pool|river|sea|lake|drain)|pulled\s+from\s+water)\b/i,
      /\b(lemas|hampir\s+lemas|tenggelam)\b/i,
    ],
    fuzzyTerms: ['drowning'],
    keywords: ['drowning', 'drowned', 'lemas', 'tenggelam'],
  },
  {
    id: 'respiratory',
    priority: 92,
    severity: 'critical',
    label: 'Severe Respiratory Distress / Asthma',
    firstAid: 'Keep patient sitting upright in a calm environment. Assist with prescribed inhaler if available and monitor breathing continuously.',
    patterns: [
      /\b(difficulty\s+breathing|hard\s+to\s+breathe|trouble\s+breathing|shortness\s+of\s+breath|cant\s+breathe|can't\s+breathe|cannot\s+breathe|gasping|wheezing|asthma(?:\s+attack)?|respiratory\s+(?:distress|failure)|hyperventilat\w*|hypoxia)\b/i,
      /\b(sesak\s+nafas|susah\s+bernafas|sukar\s+bernafas|semput|asma|lelah|tercungap)\b/i,
    ],
    fuzzyTerms: ['asthma', 'wheezing', 'respiratory', 'hyperventilating'],
    keywords: ['difficulty breathing', 'shortness of breath', 'cant breathe', 'asthma', 'wheezing', 'sesak nafas', 'susah bernafas', 'asma'],
  },
  {
    id: 'anaphylaxis',
    priority: 90,
    severity: 'critical',
    label: 'Anaphylaxis / Severe Allergic Reaction',
    firstAid: 'Check for EpiPen / epinephrine auto-injector and administer to outer thigh if available. Keep airway open and lie flat with legs raised.',
    patterns: [
      /\b(anaphylaxis|anaphylactic|severe\s+allerg\w*|allergic\s+reaction|swollen\s+(?:throat|tongue|lips|face)|throat\s+closing|hives|bee\s+sting|wasp\s+sting|stung\s+by)\b/i,
      /\b(alergi\s+teruk|alahan\s+teruk|bengkak\s+(?:muka|lidah|tekak)|disengat\s+(?:tebuan|lebah))\b/i,
    ],
    fuzzyTerms: ['anaphylaxis', 'anaphylactic', 'allergic'],
    keywords: ['anaphylaxis', 'allergic', 'swollen throat', 'swelling', 'alergi', 'bengkak'],
  },
  {
    id: 'bleeding',
    priority: 89,
    severity: 'critical',
    label: 'Severe Bleeding / Hemorrhage',
    firstAid: 'Apply firm direct pressure onto the wound using clean cloth/gauze. Elevate the limb if possible and do not remove soaked dressings.',
    patterns: [
      /\b(bleed(?:ing|s)?|blood\s+loss|hemorrhag\w*|haemorrhag\w*|gushing|spurting|deep\s+cut|laceration|severed|amputat\w*|open\s+wound|lot\s+of\s+blood)\b/i,
      /\b(berdarah|pendarahan|tumpah\s+darah|luka\s+parah|luka\s+dalam|putus)\b/i,
    ],
    fuzzyTerms: ['bleeding', 'hemorrhage', 'haemorrhage', 'laceration', 'amputated'],
    keywords: ['bleeding', 'blood', 'hemorrhage', 'gushing', 'laceration', 'berdarah', 'pendarahan', 'luka'],
  },
  {
    id: 'stroke',
    priority: 88,
    severity: 'critical',
    label: 'Suspected Stroke (FAST Alert)',
    firstAid: 'Note exact symptom onset time for hospital thrombolysis team. Keep patient calm with head slightly elevated; do NOT give food or water.',
    patterns: [
      /\b(stroke|brain\s+attack|face\s+droop\w*|drooping|slurred\s+speech|cannot\s+speak|can't\s+speak|sudden\s+numbness|paralys(?:ed|is)|paralyz(?:ed|is)|one\s+side\s+weak\w*)\b/i,
      /\b(strok|angin\s+ahmar|lumpuh|mulut\s+senget|percakapan\s+terganggu|kebas\s+sebelah)\b/i,
    ],
    fuzzyTerms: ['stroke', 'paralysed', 'paralyzed', 'paralysis'],
    keywords: ['stroke', 'drooping', 'slurred', 'paralysed', 'paralyzed', 'strok', 'angin ahmar', 'lumpuh'],
  },
  {
    id: 'penetrating',
    priority: 87,
    severity: 'critical',
    label: 'Penetrating Trauma (Stab / Gunshot)',
    firstAid: 'Control bleeding with direct pressure. Do NOT pull out any embedded object/knife; stabilize it in place and keep patient still.',
    patterns: [
      /\b(stab(?:bed|bing)?|knife\s+wound|gunshot|shot\s+in|bullet\s+wound|impaled|assault(?:ed)?)\b/i,
      /\b(tikam|kena\s+tikam|ditikam|tembak|kena\s+tembak|ditembak)\b/i,
    ],
    fuzzyTerms: ['stabbed', 'gunshot', 'impaled'],
    keywords: ['stabbed', 'knife', 'gunshot', 'shot', 'tikam', 'tembak'],
  },
  {
    id: 'seizure',
    priority: 85,
    severity: 'critical',
    label: 'Seizure / Convulsions',
    firstAid: 'Clear hard/sharp objects around the patient and cushion the head. Time the seizure. Do NOT restrain limbs or put anything in the mouth.',
    patterns: [
      /\b(seizur(?:e|es)|seizing|convuls\w*|epilep\w*|fits|having\s+a\s+fit|shaking\s+violently|foaming\s+at\s+(?:the\s+)?mouth)\b/i,
      /\b(sawan|tarik|kejang|menggigil\s+teruk|berbuih\s+mulut)\b/i,
    ],
    fuzzyTerms: ['seizure', 'seizures', 'convulsion', 'epilepsy', 'epileptic'],
    keywords: ['seizure', 'convulsion', 'epilepsy', 'shaking', 'foaming', 'sawan', 'kejang'],
  },
  {
    id: 'obstetric',
    priority: 84,
    severity: 'critical',
    label: 'Obstetric / Maternity Emergency',
    firstAid: 'Keep mother lying comfortably on her left side if in distress. Prepare clean towels; do not delay delivery if crowning is visible.',
    patterns: [
      /\b(pregnant|pregnancy|in\s+labou?r|giving\s+birth|water\s+broke|contractions|miscarriage|ectopic)\b/i,
      /\b(mengandung|hamil|bersalin|pecah\s+ketuban|sakit\s+bersalin|keguguran)\b/i,
    ],
    fuzzyTerms: ['pregnant', 'miscarriage', 'contractions'],
    keywords: ['pregnant', 'labour', 'labor', 'giving birth', 'contractions', 'mengandung', 'bersalin', 'hamil'],
  },
  {
    id: 'poisoning',
    priority: 82,
    severity: 'critical',
    label: 'Poisoning / Drug Overdose',
    firstAid: 'Keep packaging/substance container for paramedics. Monitor airway and consciousness; do NOT induce vomiting unless advised by poison control.',
    patterns: [
      /\b(poison(?:ed|ing)?|overdos(?:e|ed)|swallowed\s+(?:bleach|chemical|pills|detergent)|toxic\s+fumes|carbon\s+monoxide|gas\s+leak|drug\s+overdose)\b/i,
      /\b(keracunan|racun|tertelan|dos\s+berlebihan|terhidu\s+gas)\b/i,
    ],
    fuzzyTerms: ['poisoning', 'overdose', 'keracunan'],
    keywords: ['poison', 'poisoning', 'overdose', 'toxic', 'gas', 'racun', 'keracunan', 'tertelan'],
  },
  {
    id: 'electrocution',
    priority: 80,
    severity: 'critical',
    label: 'Electrocution / Electrical Injury',
    firstAid: 'Ensure power source is switched OFF before touching the victim. Check breathing/pulse once safe and treat entry/exit burns.',
    patterns: [
      /\b(electrocut\w*|electric\s+shock|high\s+voltage|struck\s+by\s+lightning)\b/i,
      /\b(renjatan\s+elektrik|kena\s+renjatan|dipanah\s+petir)\b/i,
    ],
    fuzzyTerms: ['electrocution', 'electrocuted'],
    keywords: ['electrocuted', 'electrocution', 'electric shock', 'lightning', 'renjatan elektrik'],
  },
  {
    id: 'head_spine',
    priority: 79,
    severity: 'critical',
    label: 'Suspected Head / Spinal Trauma',
    firstAid: 'Immobilize head and neck in neutral alignment. Do NOT move or twist the victim unless in immediate danger of fire/explosion.',
    patterns: [
      /\b(head\s+(?:injury|trauma)|hit\s+(?:his|her|their)\s+head|concussion|skull|neck\s+(?:pain|injury)|spin(?:e|al)\s+injury|back\s+injury|cannot\s+move\s+legs)\b/i,
      /\b(kecederaan\s+kepala|hentakan\s+kepala|tulang\s+belakang|cedera\s+leher)\b/i,
    ],
    fuzzyTerms: ['concussion', 'spinal'],
    keywords: ['head injury', 'concussion', 'skull', 'neck', 'spine', 'spinal', 'kepala', 'tulang belakang'],
  },
  {
    id: 'trapped',
    priority: 78,
    severity: 'critical',
    label: 'Entrapment / Crush Injury',
    firstAid: 'Alert Fire & Rescue (Bomba) alongside ambulance. Do not pull trapped limbs violently; monitor breathing and keep victim reassured.',
    patterns: [
      /\b(trapped|pinned\s+(?:under|inside)|crushed|stuck\s+inside\s+(?:car|vehicle|elevator|lift)|underneath\s+(?:car|lorry|truck))\b/i,
      /\b(tersepit|dihempap|terperangkap)\b/i,
    ],
    fuzzyTerms: ['crushed', 'trapped', 'tersepit'],
    keywords: ['trapped', 'pinned', 'crushed', 'tersepit', 'dihempap'],
  },
  {
    id: 'diabetic',
    priority: 76,
    severity: 'warning',
    label: 'Diabetic / Hypoglycemic Emergency',
    firstAid: 'If conscious and able to swallow, give fast-acting sugar (glucose/sweet drink). If unconscious, do NOT feed orally and place in recovery position.',
    patterns: [
      /\b(diabet(?:ic|es)|low\s+blood\s+sugar|hypoglyc(?:a)?emi\w*|hyperglyc(?:a)?emi\w*|insulin\s+shock)\b/i,
      /\b(kencing\s+manis|gula\s+(?:rendah|turun)|hipoglisemia)\b/i,
    ],
    fuzzyTerms: ['diabetic', 'diabetes', 'hypoglycemia'],
    keywords: ['diabetic', 'diabetes', 'blood sugar', 'hypoglycemia', 'insulin', 'kencing manis'],
  },
  {
    id: 'venom',
    priority: 75,
    severity: 'warning',
    label: 'Venomous / Snake Bite',
    firstAid: 'Keep the victim calm and immobilize the bitten limb below heart level. Do NOT cut the wound, suck venom, or apply a tight tourniquet.',
    patterns: [
      /\b(snake\s*bite|bitten\s+by\s+(?:a\s+)?snake|cobra|viper|scorpion\s+sting|jellyfish\s+sting)\b/i,
      /\b(patuk\s+ular|dipatuk\s+ular|gigit\s+ular|sengat\s+kala\s+jengking)\b/i,
    ],
    fuzzyTerms: ['scorpion'],
    keywords: ['snake', 'bitten', 'venom', 'patuk ular', 'dipatuk'],
  },
  {
    id: 'burn',
    priority: 74,
    severity: 'warning',
    label: 'Burn / Thermal Injury',
    firstAid: 'Cool burn gently with cool running water for 15–20 minutes. Do NOT apply ice, toothpaste, or butter, and do not peel stuck clothing.',
    patterns: [
      /\b(burn(?:t|ed|s|ing)?|scald(?:ed|ing)?|caught\s+fire|on\s+fire|smoke\s+inhalation|chemical\s+burn)\b/i,
      /\b(terbakar|kebakaran|melecur|kena\s+api|terhidu\s+asap)\b/i,
    ],
    fuzzyTerms: ['scalded', 'melecur', 'terbakar'],
    keywords: ['burn', 'burnt', 'fire', 'scalded', 'smoke', 'terbakar', 'kebakaran', 'melecur'],
  },
  {
    id: 'heatstroke',
    priority: 72,
    severity: 'warning',
    label: 'Heatstroke / Severe Dehydration',
    firstAid: 'Move victim to shade/air-conditioned area immediately. Loosen clothing and apply wet cool cloths to neck, armpits, and groin.',
    patterns: [
      /\b(heat\s*stroke|heat\s+exhaustion|severe\s+dehydration|hyperthermia)\b/i,
      /\b(strok\s+haba|kepanasan\s+melampau|dehidrasi\s+teruk)\b/i,
    ],
    fuzzyTerms: ['heatstroke', 'dehydration', 'hyperthermia'],
    keywords: ['heatstroke', 'heat stroke', 'dehydration', 'strok haba'],
  },
  {
    id: 'fracture',
    priority: 70,
    severity: 'warning',
    label: 'Suspected Fracture / Dislocation',
    firstAid: 'Immobilize the injured limb in the position found using a splint or sling. Apply a wrapped ice pack if swelling; do not force bone back.',
    patterns: [
      /\b(broken\s+(?:leg|arm|bone|rib|ankle|wrist|hip|collarbone|jaw)|fractur\w*|dislocat\w*|bone\s+sticking\s+out|twisted\s+ankle)\b/i,
      /\b(patah\s+(?:tulang|kaki|tangan|bahu|rusuk)|patah|retak|terkehel|tulang\s+terkeluar)\b/i,
    ],
    fuzzyTerms: ['fracture', 'fractured', 'dislocated'],
    keywords: ['broken', 'fracture', 'fractured', 'dislocated', 'bone', 'patah', 'retak', 'terkehel'],
  },
  {
    id: 'accident',
    priority: 65,
    severity: 'warning',
    label: 'Road Traffic Accident',
    firstAid: 'Ensure scene safety (hazard lights / cones). Do not move victims needlessly until spinal risk is assessed; monitor responsiveness.',
    patterns: [
      /\b(road\s+accident|car\s+crash|car\s+accident|motorcycl(?:e|ist)\s+(?:crash|accident)|hit\s+by\s+(?:a\s+)?(?:car|lorry|truck|bus|van|motor)|collision|knocked\s+(?:down|over)|run\s+over|pileup|accident|crash(?:ed)?)\b/i,
      /\b(kemalangan(?:\s+jalan\s+raya)?|eksiden|dilanggar|langgar|terbabas|rempuh)\b/i,
    ],
    fuzzyTerms: ['collision', 'accident', 'kemalangan'],
    keywords: ['accident', 'crash', 'collision', 'knocked', 'hit by', 'kemalangan', 'langgar', 'eksiden', 'terbabas'],
  },
  {
    id: 'fall',
    priority: 60,
    severity: 'warning',
    label: 'Fall / Collapse Injury',
    firstAid: 'Keep patient still and check for head/neck pain before helping them up. Monitor alertness and check for hidden fractures.',
    patterns: [
      /\b(fell\s+(?:down|from|off)|fall(?:en)?\s+from|slipped\s+and\s+fell|collapsed|tumbled)\b/i,
      /\b(jatuh|terjatuh|tergelincir|rebah)\b/i,
    ],
    fuzzyTerms: ['collapsed'],
    keywords: ['fell', 'fall', 'fallen', 'slipped', 'collapsed', 'jatuh', 'terjatuh', 'rebah'],
  },
  {
    id: 'acute_medical',
    priority: 55,
    severity: 'warning',
    label: 'Acute Medical Distress',
    firstAid: 'Keep patient seated or lying comfortably. Monitor vital signs and prepare medical history/medications for paramedics.',
    patterns: [
      /\b(vomiting\s+blood|severe\s+(?:abdominal|stomach|chest|back)\s+pain|high\s+fever|severe\s+pain|migraine|dizzy|dizziness|vertigo|shock|pale\s+and\s+sweating)\b/i,
      /\b(muntah\s+darah|sakit\s+perut\s+teruk|demam\s+panas|pening\s+teruk|sakit\s+teruk)\b/i,
    ],
    fuzzyTerms: ['vertigo', 'migraine'],
    keywords: ['vomiting blood', 'severe pain', 'abdominal pain', 'high fever', 'dizzy', 'muntah darah', 'demam panas'],
  },
  {
    id: 'paediatric',
    priority: 30,
    severity: 'info',
    label: 'Paediatric Patient',
    firstAid: null,
    patterns: [
      /\b(child|baby|infant|newborn|toddler|kid|boy|girl|son|daughter)\b/i,
      /\b(budak|bayi|kanak-kanak|anak\s+kecil)\b/i,
    ],
    fuzzyTerms: [],
    keywords: ['child', 'baby', 'infant', 'kid', 'toddler', 'budak', 'bayi', 'kanak-kanak'],
  },
  {
    id: 'elderly',
    priority: 25,
    severity: 'info',
    label: 'Elderly Patient',
    firstAid: null,
    patterns: [
      /\b(elderly|old\s+(?:man|woman|lady|person)|senior\s+citizen|grandfather|grandmother|grandpa|grandma)\b/i,
      /\b(warga\s+emas|orang\s+tua|pakcik|makcik|datuk|nenek)\b/i,
    ],
    fuzzyTerms: [],
    keywords: ['elderly', 'old man', 'old woman', 'senior', 'warga emas', 'orang tua', 'pakcik', 'makcik'],
  },
];

// Strip negated non-emergency clauses (e.g. "not bleeding", "no chest pain") while keeping real emergencies ("not breathing", "no pulse")
function _stripNegatedSymptoms(text) {
  const realEmergencyNegations = /\b(not\s+breathing|no\s+pulse|not\s+responding|not\s+waking|tak\s+bernafas|tidak\s+bernafas|tiada\s+nadi|tidak\s+sedar|tak\s+sedar)\b/gi;
  const protectedTokens = [];
  let safeText = text.replace(realEmergencyNegations, (m) => {
    const token = `__KEEP_NEG_${protectedTokens.length}__`;
    protectedTokens.push(m);
    return token;
  });

  // Remove negated symptom phrases like "not bleeding", "no fracture", "tidak berdarah", "without burns"
  safeText = safeText.replace(/\b(?:no|not|without|never|tiada|tidak|tak|bukan)\s+(?:any\s+)?(?:signs?\s+of\s+)?([a-z-]+(?:\s+[a-z-]+){0,2})/gi, (full, phrase) => {
    // Only strip if it looks like a medical symptom/condition rather than "not near KLCC"
    if (/bleed|blood|fracture|broken|burn|pain|fever|vomit|seiz|chok|swell|allerg|breath|conscious|berdarah|patah|demam|muntah|sawan/i.test(phrase)) {
      return ' ';
    }
    return full;
  });

  protectedTokens.forEach((orig, i) => {
    safeText = safeText.replace(`__KEEP_NEG_${i}__`, orig);
  });
  return safeText;
}

function extractConditions(text) {
  if (!text || !text.trim()) {
    return [{ label: 'Emergency — Nature Being Assessed', severity: 'warning', priority: 10, keywords: [] }];
  }

  const cleaned = _stripNegatedSymptoms(text);
  const lower = cleaned.toLowerCase();
  const words = lower.replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter(w => w.length >= 5);

  const detected = [];
  const seenIds = new Set();

  // Layer 1 & 2: Bilingual pattern matching across 25 clinical emergency profiles
  for (const profile of MEDICAL_PROFILES) {
    if (profile.patterns.some(re => re.test(cleaned))) {
      seenIds.add(profile.id);
      detected.push({ ...profile });
    }
  }

  // Layer 3: Typo-tolerant Levenshtein recovery on medical vocabulary (e.g., "unconcious", "seizre", "diabetis")
  for (const profile of MEDICAL_PROFILES) {
    if (seenIds.has(profile.id) || !profile.fuzzyTerms || profile.fuzzyTerms.length === 0) continue;
    let fuzzyHit = null;
    for (const w of words) {
      for (const term of profile.fuzzyTerms) {
        if (Math.abs(w.length - term.length) > 2) continue;
        const maxErr = term.length >= 8 ? 2 : 1;
        if (levenshtein(w, term) <= maxErr) {
          fuzzyHit = w;
          break;
        }
      }
      if (fuzzyHit) break;
    }
    if (fuzzyHit) {
      seenIds.add(profile.id);
      detected.push({
        ...profile,
        keywords: [...profile.keywords, fuzzyHit],
      });
    }
  }

  // Layer 4: Intelligent NLP fallback for unanticipated symptoms (e.g. "severe migraine", "swollen ankle", "vomiting")
  const hasClinicalCondition = detected.some(d => d.severity === 'critical' || d.severity === 'warning');
  if (!hasClinicalCondition) {
    const symptomRe = /\b((?:severe|acute|sudden|intense|extreme|high|heavy|bad|teruk|sangat)?\s*(?:abdominal|stomach|chest|back|neck|head|ear|eye|joint|muscle|leg|arm|pelvic|throat)?\s*(?:pain|ache|aching|cramp|cramps|swelling|swollen|infection|fever|vomiting|nausea|diarrhea|diarrhoea|rash|numbness|tingling|weakness|bleed|wound|cut|injury|trauma|spasm|migraine|fainting|sakit|bengkak|demam|muntah|cirit|luka|kebas))\b/gi;
    const extraMatches = [];
    let m;
    while ((m = symptomRe.exec(cleaned)) !== null) {
      const phrase = m[1].trim().replace(/\s+/g, ' ');
      if (phrase.length >= 4 && !extraMatches.some(x => x.toLowerCase() === phrase.toLowerCase())) {
        extraMatches.push(phrase);
      }
      if (extraMatches.length >= 3) break;
    }
    if (extraMatches.length > 0) {
      extraMatches.forEach(phrase => {
        const title = phrase.replace(/\b\w/g, c => c.toUpperCase());
        detected.push({
          id: `nlp_${phrase.toLowerCase()}`,
          priority: 50,
          severity: 'warning',
          label: `Reported Symptom: ${title}`,
          firstAid: 'Keep patient calm and comfortable. Monitor vital signs and avoid giving food or drink until paramedics evaluate.',
          keywords: phrase.toLowerCase().split(/\s+/),
        });
      });
    } else if (typeof window !== 'undefined' && window.nlp) {
      try {
        const adjNouns = window.nlp(cleaned).match('#Adjective? #Noun').out('array')
          .filter(p => /pain|hurt|ache|sick|ill|fever|vomit|dizzy|swell|wound|cut|bite|sting|trauma/i.test(p));
        if (adjNouns.length > 0) {
          const phrase = adjNouns[0].trim();
          detected.push({
            id: 'nlp_dynamic',
            priority: 45,
            severity: 'warning',
            label: `Clinical Alert: ${phrase.replace(/\b\w/g, c => c.toUpperCase())}`,
            firstAid: 'Keep patient stable and monitor consciousness and breathing while ambulance is en route.',
            keywords: phrase.toLowerCase().split(/\s+/),
          });
        }
      } catch (e) {}
    }
  }

  // Sort by clinical priority (critical life-threats at the top)
  detected.sort((a, b) => (b.priority || 0) - (a.priority || 0));

  if (!detected.length) {
    detected.push({
      id: 'assessing',
      priority: 10,
      label: 'Emergency — Nature Being Assessed',
      severity: 'warning',
      firstAid: 'Standard Protocol: Dispatch unit immediately, keep patient calm, and secure the scene.',
      keywords: [],
    });
  }
  return detected;
}
