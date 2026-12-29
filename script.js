/* ============================================================
   ChordSnap — Offline-First Digital Guitar Songbook
   Repo slug: chord-snap | Storage prefix: chord_snap_
   ============================================================ */

(() => {
  'use strict';

  const APP_ID = 'chord-snap';
  const STORAGE_PREFIX = 'chord_snap_';
  const DB_NAME = 'chord_snap_db';
  const DB_VERSION = 1;
  const STORE_SONGS = 'songs';

  const KEYS = {
    settings: `${STORAGE_PREFIX}settings`,
    init: `${STORAGE_PREFIX}initialized`
  };

  const DEFAULT_SETTINGS = {
    fontSize: 18,
    accidental: 'sharp', // 'sharp' | 'flat'
    wakeLock: true,
    bpm: 100,
    beatsPerBar: 4
  };

  // Sample starter song loaded once on first run
  const STARTER_SONG = {
    id: 'starter-sample-001',
    title: 'Sample Song (စမ်းသပ်သီချင်း)',
    artist: 'ChordSnap Demo',
    originalKey: 'G',
    capo: 0,
    tempo: 92,
    content: `# Verse 1
[G]မင်းအနား[Em]မှာ အမြဲတမ်း [C]နေချင်တယ် [D]
[G]အိပ်မက်တွေ [Em]အကုန်လုံး [C]မင်းဆီမှာ [D]

# Chorus
[C]ဒီသီချင်းလေး [D]ကို ဆိုပြ[Bm]လိုက်မယ် [Em]
[C]ဂစ်တာသံ [D]ချိုချိုလေး [G]နဲ့ [G/B] [C]

# Tip
[C]Chord တစ်ခုချင်းစီကို နှိပ်ကြည့်ရင် [Am7]လက်ကွက်ပုံ ပြပေးမယ်
[Dm7]အောက်က −1 / +1 နဲ့ [G7]Key ပြောင်းလို့ရတယ်`
  };

  // Musical note tables
  const SHARP_SCALE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const FLAT_SCALE  = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  const NOTE_INDEX = {
    'C': 0, 'B#': 0,
    'C#': 1, 'Db': 1,
    'D': 2,
    'D#': 3, 'Eb': 3,
    'E': 4, 'Fb': 4,
    'F': 5, 'E#': 5,
    'F#': 6, 'Gb': 6,
    'G': 7,
    'G#': 8, 'Ab': 8,
    'A': 9,
    'A#': 10, 'Bb': 10,
    'B': 11, 'Cb': 11
  };

  // Compact Guitar Chord Fingering Dictionary (6 strings: E A D G B e)
  // -1 = muted (x), 0 = open (o), >0 = fret number
  const CHORD_SHAPES = {
    'C':     { frets: [-1, 3, 2, 0, 1, 0], baseFret: 1 },
    'Cm':    { frets: [-1, 3, 5, 5, 4, 3], baseFret: 3, barre: { fret: 3, from: 2, to: 6 } },
    'C7':    { frets: [-1, 3, 2, 3, 1, 0], baseFret: 1 },
    'Cmaj7': { frets: [-1, 3, 2, 0, 0, 0], baseFret: 1 },
    'Cm7':   { frets: [-1, 3, 5, 3, 4, 3], baseFret: 3, barre: { fret: 3, from: 2, to: 6 } },
    'Csus4': { frets: [-1, 3, 3, 0, 1, 1], baseFret: 1 },
    'Cadd9': { frets: [-1, 3, 2, 0, 3, 0], baseFret: 1 },

    'C#':    { frets: [-1, 4, 6, 6, 6, 4], baseFret: 4, barre: { fret: 4, from: 2, to: 6 } },
    'C#m':   { frets: [-1, 4, 6, 6, 5, 4], baseFret: 4, barre: { fret: 4, from: 2, to: 6 } },
    'C#7':   { frets: [-1, 4, 6, 4, 6, 4], baseFret: 4, barre: { fret: 4, from: 2, to: 6 } },
    'C#m7':  { frets: [-1, 4, 6, 4, 5, 4], baseFret: 4, barre: { fret: 4, from: 2, to: 6 } },

    'D':     { frets: [-1, -1, 0, 2, 3, 2], baseFret: 1 },
    'Dm':    { frets: [-1, -1, 0, 2, 3, 1], baseFret: 1 },
    'D7':    { frets: [-1, -1, 0, 2, 1, 2], baseFret: 1 },
    'Dmaj7': { frets: [-1, -1, 0, 2, 2, 2], baseFret: 1 },
    'Dm7':   { frets: [-1, -1, 0, 2, 1, 1], baseFret: 1 },
    'Dsus2': { frets: [-1, -1, 0, 2, 3, 0], baseFret: 1 },
    'Dsus4': { frets: [-1, -1, 0, 2, 3, 3], baseFret: 1 },
    'Dadd9': { frets: [-1, -1, 0, 2, 3, 0], baseFret: 1 },

    'Eb':    { frets: [-1, 6, 8, 8, 8, 6], baseFret: 6, barre: { fret: 6, from: 2, to: 6 } },
    'Ebm':   { frets: [-1, 6, 8, 8, 7, 6], baseFret: 6, barre: { fret: 6, from: 2, to: 6 } },
    'Eb7':   { frets: [-1, 6, 8, 6, 8, 6], baseFret: 6 },
    'Ebmaj7':{ frets: [-1, -1, 1, 3, 3, 3], baseFret: 1 },

    'E':     { frets: [0, 2, 2, 1, 0, 0], baseFret: 1 },
    'Em':    { frets: [0, 2, 2, 0, 0, 0], baseFret: 1 },
    'E7':    { frets: [0, 2, 0, 1, 0, 0], baseFret: 1 },
    'Emaj7': { frets: [0, 2, 1, 1, 0, 0], baseFret: 1 },
    'Em7':   { frets: [0, 2, 0, 0, 0, 0], baseFret: 1 },
    'Esus4': { frets: [0, 2, 2, 2, 0, 0], baseFret: 1 },

    'F':     { frets: [1, 3, 3, 2, 1, 1], baseFret: 1, barre: { fret: 1, from: 1, to: 6 } },
    'Fm':    { frets: [1, 3, 3, 1, 1, 1], baseFret: 1, barre: { fret: 1, from: 1, to: 6 } },
    'F7':    { frets: [1, 3, 1, 2, 1, 1], baseFret: 1, barre: { fret: 1, from: 1, to: 6 } },
    'Fmaj7': { frets: [-1, -1, 3, 2, 1, 0], baseFret: 1 },
    'Fm7':   { frets: [1, 3, 1, 1, 1, 1], baseFret: 1, barre: { fret: 1, from: 1, to: 6 } },

    'F#':    { frets: [2, 4, 4, 3, 2, 2], baseFret: 2, barre: { fret: 2, from: 1, to: 6 } },
    'F#m':   { frets: [2, 4, 4, 2, 2, 2], baseFret: 2, barre: { fret: 2, from: 1, to: 6 } },
    'F#7':   { frets: [2, 4, 2, 3, 2, 2], baseFret: 2, barre: { fret: 2, from: 1, to: 6 } },
    'F#m7':  { frets: [2, 4, 2, 2, 2, 2], baseFret: 2, barre: { fret: 2, from: 1, to: 6 } },

    'G':     { frets: [3, 2, 0, 0, 0, 3], baseFret: 1 },
    'Gm':    { frets: [3, 5, 5, 3, 3, 3], baseFret: 3, barre: { fret: 3, from: 1, to: 6 } },
    'G7':    { frets: [3, 2, 0, 0, 0, 1], baseFret: 1 },
    'Gmaj7': { frets: [3, 2, 0, 0, 0, 2], baseFret: 1 },
    'Gm7':   { frets: [3, 5, 3, 3, 3, 3], baseFret: 3, barre: { fret: 3, from: 1, to: 6 } },
    'Gsus4': { frets: [3, 3, 0, 0, 1, 3], baseFret: 1 },
    'Gadd9': { frets: [3, 2, 0, 2, 0, 3], baseFret: 1 },
    'G/B':   { frets: [-1, 2, 0, 0, 3, 3], baseFret: 1 },

    'Ab':    { frets: [4, 6, 6, 5, 4, 4], baseFret: 4, barre: { fret: 4, from: 1, to: 6 } },
    'Abm':   { frets: [4, 6, 6, 4, 4, 4], baseFret: 4, barre: { fret: 4, from: 1, to: 6 } },
    'Ab7':   { frets: [4, 6, 4, 5, 4, 4], baseFret: 4, barre: { fret: 4, from: 1, to: 6 } },

    'A':     { frets: [-1, 0, 2, 2, 2, 0], baseFret: 1 },
    'Am':    { frets: [-1, 0, 2, 2, 1, 0], baseFret: 1 },
    'A7':    { frets: [-1, 0, 2, 0, 2, 0], baseFret: 1 },
    'Amaj7': { frets: [-1, 0, 2, 1, 2, 0], baseFret: 1 },
    'Am7':   { frets: [-1, 0, 2, 0, 1, 0], baseFret: 1 },
    'Asus2': { frets: [-1, 0, 2, 2, 0, 0], baseFret: 1 },
    'Asus4': { frets: [-1, 0, 2, 2, 3, 0], baseFret: 1 },

    'Bb':    { frets: [-1, 1, 3, 3, 3, 1], baseFret: 1, barre: { fret: 1, from: 2, to: 6 } },
    'Bbm':   { frets: [-1, 1, 3, 3, 2, 1], baseFret: 1, barre: { fret: 1, from: 2, to: 6 } },
    'Bb7':   { frets: [-1, 1, 3, 1, 3, 1], baseFret: 1, barre: { fret: 1, from: 2, to: 6 } },
    'Bbmaj7':{ frets: [-1, 1, 3, 2, 3, 1], baseFret: 1, barre: { fret: 1, from: 2, to: 6 } },

    'B':     { frets: [-1, 2, 4, 4, 4, 2], baseFret: 2, barre: { fret: 2, from: 2, to: 6 } },
    'Bm':    { frets: [-1, 2, 4, 4, 3, 2], baseFret: 2, barre: { fret: 2, from: 2, to: 6 } },
    'B7':    { frets: [-1, 2, 1, 2, 0, 2], baseFret: 1 },
    'Bm7':   { frets: [-1, 2, 4, 2, 3, 2], baseFret: 2, barre: { fret: 2, from: 2, to: 6 } },
    'Bdim':  { frets: [-1, 2, 3, 4, 3, -1], baseFret: 1 }
  };

  // App State
  let db = null;
  let songs = [];
  let settings = loadSettings();
  let activeSong = null;
  let transposeSteps = 0;
  let viewerUseFlat = settings.accidental === 'flat';
  let scrollRafId = null;
  let scrollPosAcc = 0;
  let isAutoScrolling = false;
  let wakeLockRef = null;
  let confirmCallback = null;

  // Metronome state
  let audioCtx = null;
  let metroTimer = null;
  let isMetroPlaying = false;
  let currentBeat = 0;
  let tapTimes = [];

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  // ============================================================
  // 1. Storage Layer (localStorage + IndexedDB)
  // ============================================================
  function loadSettings() {
    try {
      const raw = localStorage.getItem(KEYS.settings);
      if (!raw) return { ...DEFAULT_SETTINGS };
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings() {
    localStorage.setItem(KEYS.settings, JSON.stringify(settings));
    document.documentElement.style.setProperty('--lyric-size', `${settings.fontSize}px`);
  }

  function openDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const database = e.target.result;
        if (!database.objectStoreNames.contains(STORE_SONGS)) {
          database.createObjectStore(STORE_SONGS, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function putItem(storeName, item) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const req = tx.objectStore(storeName).put(item);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function getAllItems(storeName) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  function deleteItem(storeName, key) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const req = tx.objectStore(storeName).delete(key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  function clearStore(storeName) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const req = tx.objectStore(storeName).clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  // ============================================================
  // 2. Chord Normalization, Transpose & Diagram SVG
  // ============================================================
  function sectionsToChordPro(sections) {
    if (!Array.isArray(sections)) return '';
    return sections
      .map((sec) => {
        const header = sec.name ? `# ${sec.name}\n` : '';
        const lines = Array.isArray(sec.lines) ? sec.lines.join('\n') : '';
        return `${header}${lines}`;
      })
      .join('\n\n');
  }

  function normalizeSong(raw) {
    const now = new Date().toISOString();
    let content = '';
    if (typeof raw.content === 'string') {
      content = raw.content;
    } else if (Array.isArray(raw.sections)) {
      content = sectionsToChordPro(raw.sections);
    }

    const origKey = String(raw.originalKey || raw.key || 'C').trim() || 'C';
    const id = String(raw.id || `song-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`).trim();

    return {
      id,
      title: String(raw.title || 'Untitled Song').trim(),
      artist: String(raw.artist || '').trim(),
      originalKey: origKey,
      capo: Math.max(0, Math.min(12, Number(raw.capo) || 0)),
      tempo: raw.tempo ? Math.max(40, Math.min(240, Number(raw.tempo))) : null,
      content: content.trim(),
      updatedAt: raw.updatedAt || now
    };
  }

  function transposeNote(note, steps, useFlat) {
    const idx = NOTE_INDEX[note];
    if (idx === undefined) return note;
    const nextIdx = (idx + steps + 120) % 12;
    return useFlat ? FLAT_SCALE[nextIdx] : SHARP_SCALE[nextIdx];
  }

  function transposeChord(chord, steps, useFlat) {
    if (!chord) return chord;
    const match = chord.trim().match(/^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/);
    if (!match) return chord;
    const [, root, suffix, bass] = match;
    const newRoot = transposeNote(root, steps, useFlat);
    const newBass = bass ? '/' + transposeNote(bass, steps, useFlat) : '';
    return `${newRoot}${suffix}${newBass}`;
  }

  function lookupChordShape(chord) {
    const clean = chord.trim();
    if (CHORD_SHAPES[clean]) return { shape: CHORD_SHAPES[clean], label: clean };

    // Try enharmonic equivalent
    const enhMap = {
      'C#': 'Db', 'Db': 'C#', 'D#': 'Eb', 'Eb': 'D#',
      'F#': 'Gb', 'Gb': 'F#', 'G#': 'Ab', 'Ab': 'G#',
      'A#': 'Bb', 'Bb': 'A#'
    };
    const m = clean.match(/^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/);
    if (m) {
      const [, root, suffix, bass] = m;
      const altRoot = enhMap[root];
      if (altRoot && CHORD_SHAPES[altRoot + suffix + (bass ? '/' + bass : '')]) {
        return { shape: CHORD_SHAPES[altRoot + suffix + (bass ? '/' + bass : '')], label: clean };
      }
      if (bass) {
        const baseName = root + suffix;
        if (CHORD_SHAPES[baseName]) {
          return { shape: CHORD_SHAPES[baseName], label: clean, note: `Showing base chord ${baseName}` };
        }
        if (altRoot && CHORD_SHAPES[altRoot + suffix]) {
          return { shape: CHORD_SHAPES[altRoot + suffix], label: clean, note: `Showing base chord ${altRoot + suffix}` };
        }
      }
      // Simplified fallback (e.g. Gmaj9 -> G, Am9 -> Am)
      const isMinor = suffix.startsWith('m') && !suffix.startsWith('maj');
      const simpleKey = root + (isMinor ? 'm' : '');
      if (CHORD_SHAPES[simpleKey]) {
        return { shape: CHORD_SHAPES[simpleKey], label: clean, note: `Showing basic shape (${simpleKey})` };
      }
      if (altRoot && CHORD_SHAPES[altRoot + (isMinor ? 'm' : '')]) {
        const ak = altRoot + (isMinor ? 'm' : '');
        return { shape: CHORD_SHAPES[ak], label: clean, note: `Showing basic shape (${ak})` };
      }
    }
    return null;
  }

  function renderChordSVG(shape) {
    const W = 210, H = 225;
    const padL = 36, padT = 38;
    const strGap = 28, fretGap = 32;
    const numFrets = 5;
    const numStrings = 6;
    const gridW = strGap * (numStrings - 1);
    const gridH = fretGap * numFrets;
    const baseFret = shape.baseFret || 1;

    let svg = `<svg viewBox="0 0 ${W} ${H}" width="210" height="225" xmlns="http://www.w3.org/2000/svg">`;

    // Fret number label if not open position
    if (baseFret > 1) {
      svg += `<text x="16" y="${padT + fretGap * 0.65}" fill="#0c72b8" font-size="13" font-weight="700" text-anchor="middle">${baseFret}fr</text>`;
    }

    // Nut or top line
    svg += `<line x1="${padL}" y1="${padT}" x2="${padL + gridW}" y2="${padT}" stroke="${baseFret === 1 ? '#16324f' : '#8aa8c7'}" stroke-width="${baseFret === 1 ? 5 : 2}" stroke-linecap="round" />`;

    // Frets
    for (let f = 1; f <= numFrets; f++) {
      const y = padT + f * fretGap;
      svg += `<line x1="${padL}" y1="${y}" x2="${padL + gridW}" y2="${y}" stroke="#bdd4eb" stroke-width="1.5" />`;
    }

    // Strings
    for (let s = 0; s < numStrings; s++) {
      const x = padL + s * strGap;
      svg += `<line x1="${x}" y1="${padT}" x2="${x}" y2="${padT + gridH}" stroke="#6c89a6" stroke-width="${1.85 - s * 0.14}" />`;
    }

    // Barre bar
    if (shape.barre) {
      const relFret = shape.barre.fret - baseFret + 1;
      if (relFret >= 1 && relFret <= numFrets) {
        const y = padT + (relFret - 0.5) * fretGap;
        const x1 = padL + (shape.barre.from - 1) * strGap;
        const x2 = padL + (shape.barre.to - 1) * strGap;
        svg += `<rect x="${x1 - 8}" y="${y - 9}" width="${x2 - x1 + 16}" height="18" rx="9" fill="#1f94e2" stroke="#0d65a0" stroke-width="1.2" />`;
      }
    }

    // Open / Mute markers & Finger dots
    shape.frets.forEach((fret, s) => {
      const x = padL + s * strGap;
      if (fret === -1) {
        svg += `<text x="${x}" y="${padT - 12}" fill="#e04848" font-size="14" font-weight="700" text-anchor="middle">×</text>`;
      } else if (fret === 0) {
        svg += `<circle cx="${x}" cy="${padT - 15}" r="6" fill="#ffffff" stroke="#53779c" stroke-width="2" />`;
      } else {
        const rel = fret - baseFret + 1;
        if (rel >= 1 && rel <= numFrets) {
          const y = padT + (rel - 0.5) * fretGap;
          svg += `<circle cx="${x}" cy="${y}" r="9.5" fill="#2397e5" stroke="#ffffff" stroke-width="2" />`;
        }
      }
    });

    // String names at bottom
    ['E', 'A', 'D', 'G', 'B', 'e'].forEach((n, i) => {
      const x = padL + i * strGap;
      svg += `<text x="${x}" y="${padT + gridH + 20}" fill="#506c88" font-size="11.5" font-weight="600" text-anchor="middle">${n}</text>`;
    });

    svg += `</svg>`;
    return svg;
  }

  function openChordSheet(chord) {
    const result = lookupChordShape(chord);
    $('chordSheetTitle').textContent = chord;
    if (result) {
      $('chordDiagramWrap').innerHTML = renderChordSVG(result.shape);
      $('chordDiagramNote').textContent = result.note || 'Tap outside or × to close';
    } else {
      $('chordDiagramWrap').innerHTML = `<div style="padding:28px 16px;color:#516d88;font-size:0.9rem;text-align:center;">No diagram available for <strong>${escapeHtml(chord)}</strong> yet.</div>`;
      $('chordDiagramNote').textContent = '';
    }
    $('chordModalBackdrop').classList.remove('hidden');
  }

  // ============================================================
  // 3. ChordPro Renderer
  // ============================================================
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isSectionHeading(line) {
    const trimmed = line.trim();
    if (trimmed.startsWith('#')) return trimmed.replace(/^#+\s*/, '');
    if (/^\[(Intro|Verse|Chorus|Pre-?Chorus|Bridge|Outro|Solo|Interlude|Hook|Ending|Instrumental|Tip)[^\]]*\]$/i.test(trimmed)) {
      return trimmed.slice(1, -1);
    }
    return null;
  }

  function renderSongBody(content) {
    const lines = (content || '').split(/\r?\n/);
    const container = $('viewerBody');
    container.innerHTML = '';

    for (const rawLine of lines) {
      const trimmed = rawLine.trim();
      if (!trimmed) {
        const blank = document.createElement('div');
        blank.className = 'chord-line blank';
        container.appendChild(blank);
        continue;
      }

      const headingText = isSectionHeading(trimmed);
      if (headingText) {
        const h = document.createElement('div');
        h.className = 'section-heading';
        h.textContent = headingText;
        container.appendChild(h);
        continue;
      }

      const lineEl = document.createElement('div');
      lineEl.className = 'chord-line';

      // Split into chord + following lyric chunks
      const regex = /\[([^\]]+)\]([^[]*)/g;
      let lastIndex = 0;
      let match;
      let hasBracket = false;

      // Text before first bracket
      const firstBracket = rawLine.indexOf('[');
      if (firstBracket > 0) {
        const leading = rawLine.slice(0, firstBracket);
        lineEl.appendChild(createChordPair('', leading));
      }

      while ((match = regex.exec(rawLine)) !== null) {
        hasBracket = true;
        const chordRaw = match[1].trim();
        const lyric = match[2] || '';
        const transposed = transposeChord(chordRaw, transposeSteps, viewerUseFlat);
        lineEl.appendChild(createChordPair(transposed, lyric));
        lastIndex = regex.lastIndex;
      }

      if (!hasBracket) {
        lineEl.appendChild(createChordPair('', rawLine));
      } else if (lastIndex < rawLine.length) {
        lineEl.appendChild(createChordPair('', rawLine.slice(lastIndex)));
      }

      container.appendChild(lineEl);
    }
  }

  function createChordPair(chordText, lyricText) {
    const pair = document.createElement('span');
    pair.className = 'chord-pair';

    const chordEl = document.createElement('span');
    chordEl.className = chordText ? 'chord-token' : 'chord-token empty';
    chordEl.textContent = chordText || '\u00A0';
    if (chordText) {
      chordEl.addEventListener('click', () => openChordSheet(chordText));
    }

    const lyricEl = document.createElement('span');
    lyricEl.className = 'lyric-token';
    lyricEl.textContent = lyricText === '' ? '\u00A0\u00A0' : lyricText;

    pair.appendChild(chordEl);
    pair.appendChild(lyricEl);
    return pair;
  }

  // ============================================================
  // 4. Library & Song Viewer
  // ============================================================
  function refreshKeyFilter() {
    const select = $('keyFilterSelect');
    const current = select.value;
    const keySet = new Set(songs.map((s) => s.originalKey).filter(Boolean));
    const sorted = Array.from(keySet).sort();
    select.innerHTML = `<option value="">All Keys</option>` +
      sorted.map((k) => `<option value="${escapeHtml(k)}">${escapeHtml(k)}</option>`).join('');
    if (keySet.has(current)) select.value = current;
  }

  function renderLibrary() {
    const query = $('searchInput').value.trim().toLowerCase();
    const keyFilter = $('keyFilterSelect').value;

    $('clearSearchBtn').classList.toggle('hidden', !query);

    const filtered = songs
      .filter((s) => {
        if (keyFilter && s.originalKey !== keyFilter) return false;
        if (!query) return true;
        return (
          s.title.toLowerCase().includes(query) ||
          (s.artist || '').toLowerCase().includes(query) ||
          (s.originalKey || '').toLowerCase().includes(query)
        );
      })
      .sort((a, b) => a.title.localeCompare(b.title));

    $('songCountLabel').textContent = `${filtered.length} song${filtered.length === 1 ? '' : 's'}`;
    $('storageMeta').textContent = `${songs.length} song${songs.length === 1 ? '' : 's'} stored locally in ${DB_NAME}`;

    const listEl = $('songList');
    listEl.innerHTML = '';

    if (filtered.length === 0) {
      $('emptyState').classList.remove('hidden');
      return;
    }
    $('emptyState').classList.add('hidden');

    for (const song of filtered) {
      const card = document.createElement('div');
      card.className = 'song-card';
      card.innerHTML = `
        <div class="song-card-main">
          <div class="song-card-title">${escapeHtml(song.title)}</div>
          <div class="song-card-artist">${escapeHtml(song.artist || 'Unknown artist')}</div>
        </div>
        <div class="song-card-badges">
          ${song.capo > 0 ? `<span class="badge-capo">Capo ${song.capo}</span>` : ''}
          <span class="badge-key">${escapeHtml(song.originalKey)}</span>
        </div>
      `;
      card.addEventListener('click', () => openViewer(song));
      listEl.appendChild(card);
    }
  }

  function openViewer(song) {
    activeSong = song;
    transposeSteps = 0;
    viewerUseFlat = settings.accidental === 'flat';
    stopAutoScroll();
    $('viewerScroll').scrollTop = 0;
    updateViewerUI();
    $('songViewer').classList.remove('hidden');
    requestWakeLock();
  }

  function closeViewer() {
    stopAutoScroll();
    releaseWakeLock();
    $('songViewer').classList.add('hidden');
    activeSong = null;
  }

  function updateViewerUI() {
    if (!activeSong) return;
    const currentKey = transposeChord(activeSong.originalKey, transposeSteps, viewerUseFlat);
    $('viewerTitle').textContent = activeSong.title;
    $('viewerSubtitle').textContent = [
      activeSong.artist || 'Unknown artist',
      `Key ${currentKey}`
    ].join(' • ');

    $('currentKeyVal').textContent = currentKey;
    $('toggleAccBtn').textContent = viewerUseFlat ? 'b' : '#';
    $('toggleAccBtn').classList.toggle('active', viewerUseFlat);

    const chips = [];
    chips.push(`Original: ${activeSong.originalKey}`);
    if (transposeSteps !== 0) {
      chips.push(`Transpose: ${transposeSteps > 0 ? '+' : ''}${transposeSteps}`);
    }
    if (activeSong.capo > 0) chips.push(`Capo ${activeSong.capo}`);
    if (activeSong.tempo) chips.push(`${activeSong.tempo} BPM`);

    $('viewerMetaChips').innerHTML = chips.map((c) => `<span class="meta-chip">${escapeHtml(c)}</span>`).join('');
    renderSongBody(activeSong.content);
  }

  // Auto-Scroll
  function toggleAutoScroll() {
    if (isAutoScrolling) {
      stopAutoScroll();
    } else {
      isAutoScrolling = true;
      scrollPosAcc = $('viewerScroll').scrollTop;
      $('autoScrollBtn').textContent = 'Pause';
      $('autoScrollBtn').classList.add('playing');
      let lastTime = performance.now();

      const step = (now) => {
        if (!isAutoScrolling) return;
        const dt = (now - lastTime) / 1000;
        lastTime = now;
        const speed = Number($('scrollSpeedSlider').value); // 1..10
        const pxPerSec = 10 + speed * 9;
        const scroller = $('viewerScroll');
        scrollPosAcc += pxPerSec * dt;
        scroller.scrollTop = scrollPosAcc;

        if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2) {
          stopAutoScroll();
          return;
        }
        scrollRafId = requestAnimationFrame(step);
      };
      scrollRafId = requestAnimationFrame(step);
    }
  }

  function stopAutoScroll() {
    isAutoScrolling = false;
    if (scrollRafId) {
      cancelAnimationFrame(scrollRafId);
      scrollRafId = null;
    }
    $('autoScrollBtn').textContent = 'Play';
    $('autoScrollBtn').classList.remove('playing');
  }

  // Wake Lock
  async function requestWakeLock() {
    if (!settings.wakeLock || !('wakeLock' in navigator)) return;
    try {
      wakeLockRef = await navigator.wakeLock.request('screen');
    } catch {
      // Silently ignore on unsupported browsers
    }
  }

  async function releaseWakeLock() {
    if (wakeLockRef) {
      try { await wakeLockRef.release(); } catch {}
      wakeLockRef = null;
    }
  }

  // ============================================================
  // 5. Add / Edit / Merge JSON / Backup & Restore
  // ============================================================
  function switchTab(tabName) {
    document.querySelectorAll('.tab-view').forEach((el) => el.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach((el) => el.classList.remove('active'));
    const view = $(`view-${tabName}`);
    if (view) view.classList.add('active');
    const navBtn = document.querySelector(`.nav-item[data-tab="${tabName}"]`);
    if (navBtn) navBtn.classList.add('active');
  }

  function switchSubtab(subName) {
    document.querySelectorAll('.segment-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.subtab === subName);
    });
    document.querySelectorAll('.subtab-panel').forEach((p) => {
      p.classList.toggle('active', p.id === `panel-${subName}`);
    });
  }

  function openEditMode(song) {
    closeViewer();
    switchTab('add');
    switchSubtab('manual');
    $('editSongId').value = song.id;
    $('songTitle').value = song.title;
    $('songArtist').value = song.artist || '';
    $('songKey').value = song.originalKey || 'C';
    $('songCapo').value = song.capo || 0;
    $('songTempo').value = song.tempo || '';
    $('songContent').value = song.content || '';
    $('editorHeading').textContent = 'Edit Song';
    $('saveSongBtn').textContent = 'Update Song';
    $('cancelEditBtn').classList.remove('hidden');
  }

  function resetEditorForm() {
    $('songForm').reset();
    $('editSongId').value = '';
    $('songKey').value = 'C';
    $('songCapo').value = '0';
    $('editorHeading').textContent = 'New Song';
    $('saveSongBtn').textContent = 'Save Song';
    $('cancelEditBtn').classList.add('hidden');
  }

  async function handleSaveSong(e) {
    e.preventDefault();
    const existingId = $('editSongId').value.trim();
    const songObj = normalizeSong({
      id: existingId || undefined,
      title: $('songTitle').value,
      artist: $('songArtist').value,
      originalKey: $('songKey').value || 'C',
      capo: Number($('songCapo').value) || 0,
      tempo: $('songTempo').value ? Number($('songTempo').value) : null,
      content: $('songContent').value
    });

    await putItem(STORE_SONGS, songObj);
    songs = await getAllItems(STORE_SONGS);
    refreshKeyFilter();
    renderLibrary();
    resetEditorForm();
    showToast(existingId ? 'Song updated!' : 'Song saved to library!');
    switchTab('library');
  }

  async function mergeSongsFromJsonText(jsonText) {
    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      showToast('Invalid JSON format.');
      return;
    }

    // Validate app tag if present
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && parsed.app && parsed.app !== APP_ID) {
      showToast(`Wrong app file ("${parsed.app}"). Expected "${APP_ID}".`);
      return;
    }

    let list = [];
    if (Array.isArray(parsed)) {
      list = parsed;
    } else if (Array.isArray(parsed.songs)) {
      list = parsed.songs;
    } else if (parsed.data && Array.isArray(parsed.data.songs)) {
      list = parsed.data.songs;
    } else if (parsed && typeof parsed === 'object' && parsed.title) {
      list = [parsed];
    }

    if (list.length === 0) {
      showToast('No songs found in this JSON.');
      return;
    }

    const existingIds = new Set(songs.map((s) => s.id));
    let added = 0;
    let updated = 0;

    for (const raw of list) {
      if (!raw || !raw.title) continue;
      const song = normalizeSong(raw);
      await putItem(STORE_SONGS, song);
      if (existingIds.has(song.id)) updated++;
      else added++;
    }

    songs = await getAllItems(STORE_SONGS);
    refreshKeyFilter();
    renderLibrary();
    $('songImportText').value = '';
    showToast(`Merged: ${added} added, ${updated} updated.`);
    switchTab('library');
  }

  async function exportFullBackup() {
    const allSongs = await getAllItems(STORE_SONGS);
    const savedLocal = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX)) {
        savedLocal[k] = localStorage.getItem(k);
      }
    }

    const backup = {
      app: APP_ID,
      type: 'full-backup',
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: savedLocal,
      data: { songs: allSongs }
    };

    const dateStr = new Date().toISOString().slice(0, 10);
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${APP_ID}-backup-${dateStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Backup exported (${allSongs.length} songs).`);
  }

  async function restoreFullBackup(file) {
    let backup;
    try {
      const text = await file.text();
      backup = JSON.parse(text);
    } catch {
      showToast('Could not read backup file.');
      return;
    }

    if (!backup || backup.app !== APP_ID) {
      showToast(`Invalid backup! Expected app "${APP_ID}".`);
      return;
    }

    const songList = backup.data && Array.isArray(backup.data.songs)
      ? backup.data.songs
      : (Array.isArray(backup.songs) ? backup.songs : null);

    if (!songList) {
      showToast('Backup file has no songs data.');
      return;
    }

    // Restore settings
    if (backup.settings && typeof backup.settings === 'object') {
      Object.entries(backup.settings).forEach(([k, v]) => {
        if (k.startsWith(STORAGE_PREFIX)) {
          localStorage.setItem(k, v);
        }
      });
      settings = loadSettings();
      applySettingsToUI();
    }

    // Restore IndexedDB songs
    await clearStore(STORE_SONGS);
    for (const raw of songList) {
      if (raw && raw.title) {
        await putItem(STORE_SONGS, normalizeSong(raw));
      }
    }

    songs = await getAllItems(STORE_SONGS);
    refreshKeyFilter();
    renderLibrary();
    showToast(`Restored ${songs.length} songs!`);
  }

  // ============================================================
  // 6. Metronome (Web Audio API)
  // ============================================================
  function ensureAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
  }

  function playClick(isAccent) {
    ensureAudioCtx();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = isAccent ? 1050 : 780;
    gain.gain.setValueAtTime(isAccent ? 0.35 : 0.2, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.06);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.07);
  }

  function renderBeatDots() {
    const wrap = $('beatDots');
    wrap.innerHTML = '';
    for (let i = 0; i < settings.beatsPerBar; i++) {
      const dot = document.createElement('span');
      dot.className = 'beat-dot' + (i === 0 ? ' accent' : '');
      dot.dataset.beat = String(i);
      wrap.appendChild(dot);
    }
  }

  function stepMetronome() {
    const isAccent = currentBeat === 0;
    playClick(isAccent);
    document.querySelectorAll('.beat-dot').forEach((d, idx) => {
      d.classList.toggle('active', idx === currentBeat);
    });
    currentBeat = (currentBeat + 1) % settings.beatsPerBar;
  }

  function toggleMetronome() {
    if (isMetroPlaying) {
      stopMetronome();
    } else {
      ensureAudioCtx();
      isMetroPlaying = true;
      currentBeat = 0;
      $('metroToggleBtn').textContent = 'Stop';
      stepMetronome();
      const intervalMs = 60000 / settings.bpm;
      metroTimer = setInterval(stepMetronome, intervalMs);
    }
  }

  function stopMetronome() {
    isMetroPlaying = false;
    if (metroTimer) {
      clearInterval(metroTimer);
      metroTimer = null;
    }
    $('metroToggleBtn').textContent = 'Start';
    document.querySelectorAll('.beat-dot').forEach((d) => d.classList.remove('active'));
  }

  function setBpm(newBpm) {
    const clamped = Math.max(40, Math.min(220, Math.round(newBpm)));
    settings.bpm = clamped;
    saveSettings();
    $('bpmValue').textContent = clamped;
    $('bpmSlider').value = clamped;
    if (isMetroPlaying) {
      clearInterval(metroTimer);
      metroTimer = setInterval(stepMetronome, 60000 / settings.bpm);
    }
  }

  function handleTapTempo() {
    const now = performance.now();
    if (tapTimes.length > 0 && now - tapTimes[tapTimes.length - 1] > 2000) {
      tapTimes = [];
    }
    tapTimes.push(now);
    if (tapTimes.length > 5) tapTimes.shift();
    if (tapTimes.length >= 2) {
      const diffs = [];
      for (let i = 1; i < tapTimes.length; i++) diffs.push(tapTimes[i] - tapTimes[i - 1]);
      const avg = diffs.reduce((a, b) => a + b, 0) / diffs.length;
      setBpm(60000 / avg);
    }
  }

  // ============================================================
  // 7. UI Helpers (Toast, Confirm, Settings Sync, Online Badge)
  // ============================================================
  let toastTimer = null;
  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  function showConfirm(title, message, okLabel, onOk) {
    $('confirmTitle').textContent = title;
    $('confirmMessage').textContent = message;
    $('confirmOkBtn').textContent = okLabel || 'Confirm';
    confirmCallback = onOk;
    $('confirmBackdrop').classList.remove('hidden');
  }

  function applySettingsToUI() {
    document.documentElement.style.setProperty('--lyric-size', `${settings.fontSize}px`);
    $('fontSizeSlider').value = settings.fontSize;
    $('fontSizeLabel').textContent = `${settings.fontSize}px`;
    $('wakeLockToggle').checked = !!settings.wakeLock;
    $('bpmValue').textContent = settings.bpm;
    $('bpmSlider').value = settings.bpm;
    document.querySelectorAll('#accidentalPrefGroup .pill-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.acc === settings.accidental);
    });
    document.querySelectorAll('#beatsPerBarGroup .pill-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.beats) === settings.beatsPerBar);
    });
    renderBeatDots();
  }

  function updateOnlineBadge() {
    const badge = $('offlineBadge');
    if (navigator.onLine) {
      badge.textContent = 'Ready Offline';
      badge.classList.add('online');
    } else {
      badge.textContent = 'Offline Mode';
      badge.classList.remove('online');
    }
  }

  // ============================================================
  // 8. Event Binding & Init
  // ============================================================
  function bindEvents() {
    // Bottom nav
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Subtabs
    document.querySelectorAll('.segment-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchSubtab(btn.dataset.subtab));
    });

    // Search & filter
    $('searchInput').addEventListener('input', renderLibrary);
    $('clearSearchBtn').addEventListener('click', () => {
      $('searchInput').value = '';
      renderLibrary();
    });
    $('keyFilterSelect').addEventListener('change', renderLibrary);
    $('emptyAddBtn').addEventListener('click', () => {
      switchTab('add');
      switchSubtab('import');
    });

    // Import JSON file & text
    $('importDropZone').addEventListener('click', () => $('songImportFile').click());
    $('songImportFile').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const text = await file.text();
      await mergeSongsFromJsonText(text);
      e.target.value = '';
    });
    $('mergeJsonBtn').addEventListener('click', async () => {
      const text = $('songImportText').value.trim();
      if (!text) {
        showToast('Paste JSON text or select a file first.');
        return;
      }
      await mergeSongsFromJsonText(text);
    });

    // Manual song editor
    $('songForm').addEventListener('submit', handleSaveSong);
    $('cancelEditBtn').addEventListener('click', resetEditorForm);

    // Song Viewer
    $('viewerBackBtn').addEventListener('click', closeViewer);
    $('viewerEditBtn').addEventListener('click', () => {
      if (activeSong) openEditMode(activeSong);
    });
    $('viewerDeleteBtn').addEventListener('click', () => {
      if (!activeSong) return;
      const target = activeSong;
      showConfirm('Delete Song', `Delete "${target.title}" from this device?`, 'Delete', async () => {
        await deleteItem(STORE_SONGS, target.id);
        songs = await getAllItems(STORE_SONGS);
        closeViewer();
        refreshKeyFilter();
        renderLibrary();
        showToast('Song deleted.');
      });
    });

    $('transposeDownBtn').addEventListener('click', () => {
      transposeSteps -= 1;
      updateViewerUI();
    });
    $('transposeUpBtn').addEventListener('click', () => {
      transposeSteps += 1;
      updateViewerUI();
    });
    $('transposeResetBtn').addEventListener('click', () => {
      transposeSteps = 0;
      updateViewerUI();
    });
    $('toggleAccBtn').addEventListener('click', () => {
      viewerUseFlat = !viewerUseFlat;
      updateViewerUI();
    });

    $('autoScrollBtn').addEventListener('click', toggleAutoScroll);
    $('scrollSpeedSlider').addEventListener('input', (e) => {
      $('scrollSpeedVal').textContent = e.target.value;
    });
    $('viewerScroll').addEventListener('touchstart', () => {
      if (isAutoScrolling) scrollPosAcc = $('viewerScroll').scrollTop;
    }, { passive: true });

    // Chord Bottom Sheet
    $('closeChordSheetBtn').addEventListener('click', () => $('chordModalBackdrop').classList.add('hidden'));
    $('chordModalBackdrop').addEventListener('click', (e) => {
      if (e.target === $('chordModalBackdrop')) $('chordModalBackdrop').classList.add('hidden');
    });

    // Confirm Modal
    $('confirmCancelBtn').addEventListener('click', () => {
      $('confirmBackdrop').classList.add('hidden');
      confirmCallback = null;
    });
    $('confirmOkBtn').addEventListener('click', async () => {
      $('confirmBackdrop').classList.add('hidden');
      if (confirmCallback) {
        const cb = confirmCallback;
        confirmCallback = null;
        await cb();
      }
    });

    // Metronome
    $('bpmSlider').addEventListener('input', (e) => setBpm(Number(e.target.value)));
    $('bpmMinusBtn').addEventListener('click', () => setBpm(settings.bpm - 1));
    $('bpmPlusBtn').addEventListener('click', () => setBpm(settings.bpm + 1));
    $('metroToggleBtn').addEventListener('click', toggleMetronome);
    $('tapTempoBtn').addEventListener('click', handleTapTempo);
    document.querySelectorAll('#beatsPerBarGroup .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        settings.beatsPerBar = Number(btn.dataset.beats);
        saveSettings();
        applySettingsToUI();
        if (isMetroPlaying) currentBeat = 0;
      });
    });

    // Settings
    $('fontSizeSlider').addEventListener('input', (e) => {
      settings.fontSize = Number(e.target.value);
      saveSettings();
      $('fontSizeLabel').textContent = `${settings.fontSize}px`;
    });
    document.querySelectorAll('#accidentalPrefGroup .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        settings.accidental = btn.dataset.acc;
        saveSettings();
        applySettingsToUI();
      });
    });
    $('wakeLockToggle').addEventListener('change', (e) => {
      settings.wakeLock = e.target.checked;
      saveSettings();
    });

    $('exportBackupBtn').addEventListener('click', exportFullBackup);
    $('restoreBackupFile').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      await restoreFullBackup(file);
      e.target.value = '';
    });

    $('clearAllDataBtn').addEventListener('click', () => {
      showConfirm('Clear All Songs', 'This removes all saved songs from this phone. Make sure you exported a backup first.', 'Clear All', async () => {
        await clearStore(STORE_SONGS);
        songs = [];
        refreshKeyFilter();
        renderLibrary();
        showToast('All local songs cleared.');
      });
    });

    window.addEventListener('online', updateOnlineBadge);
    window.addEventListener('offline', updateOnlineBadge);
  }

  async function init() {
    applySettingsToUI();
    updateOnlineBadge();
    bindEvents();

    db = await openDB();
    songs = await getAllItems(STORE_SONGS);

    // Seed one starter song on very first launch
    if (songs.length === 0 && !localStorage.getItem(KEYS.init)) {
      await putItem(STORE_SONGS, normalizeSong(STARTER_SONG));
      localStorage.setItem(KEYS.init, '1');
      songs = await getAllItems(STORE_SONGS);
    }

    refreshKeyFilter();
    renderLibrary();
  }

  init().catch((err) => {
    console.error('ChordSnap init failed:', err);
    showToast('Database init error.');
  });
})();
