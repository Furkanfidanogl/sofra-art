const NOTEBOOK_KEY = 'sofra-notebook-v1';
const RITUAL_KEY = 'sofra-intro-v1';
const TYPE_KEY = 'sofra-reading-size';
const SEALS_KEY = 'sofra-seals-v1';

const SOUND_LABELS = {
  silence: 'SESSİZLİK',
  rain: 'YAĞMUR',
  fireplace: 'ŞÖMİNE',
  night: 'GECE',
};

export function normalizeQuote(text) {
  return String(text || '').replace(/\s+/g, ' ').trim();
}

export function readList(storage, key) {
  try {
    const raw = storage?.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeJson(storage, key, value) {
  try {
    storage?.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function readMap(storage, key) {
  try {
    const raw = storage?.getItem(key);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function toggleNotebookEntry(entries, { text, slug, title }) {
  const clean = normalizeQuote(text);
  if (!clean) return { entries, saved: false };
  const exists = entries.some(item => item.text === clean);
  if (exists) {
    return { entries: entries.filter(item => item.text !== clean), saved: false };
  }
  const next = [...entries, { text: clean, slug: slug || '', title: title || 'Sofra Art', savedAt: new Date().toISOString() }].slice(-60);
  return { entries: next, saved: true };
}

export function latestQuoteForCard(entries, fallbackQuote) {
  if (Array.isArray(entries) && entries.length) {
    const last = entries[entries.length - 1];
    if (last?.text) return last.text;
  }
  return normalizeQuote(fallbackQuote);
}

export function buildPinterestShareUrl({ url, media, quote }) {
  const params = new URLSearchParams({
    url: url || 'https://sofrart.tr/',
    media: media || 'https://sofrart.tr/images/quiet-lake.jpg',
    description: `“${normalizeQuote(quote)}” — Sofra Art · sofrart.tr`,
  });
  return `https://pinterest.com/pin/create/button/?${params.toString()}`;
}

export function isValidEmail(email) {
  const value = String(email || '').trim();
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

function wrapLines(ctx, text, maxWidth) {
  const words = normalizeQuote(text).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function renderPinterestCardCanvas(doc, { quote, title = 'Sofra Art · Okuma Odası' }) {
  const canvas = doc.createElement('canvas');
  canvas.width = 1000;
  canvas.height = 1500;
  const ctx = canvas.getContext('2d');

  // Warm archival parchment surface matching Sofra quote card
  const bg = ctx.createLinearGradient(0, 0, 1000, 1500);
  bg.addColorStop(0, '#f4efe6');
  bg.addColorStop(0.55, '#eee7da');
  bg.addColorStop(1, '#e6ddcd');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1000, 1500);

  // Subtle inner gold-ink architectural frame
  ctx.strokeStyle = 'rgba(138, 114, 67, 0.34)';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, 888, 1388);
  ctx.strokeStyle = 'rgba(138, 114, 67, 0.14)';
  ctx.strokeRect(72, 72, 856, 1356);

  // Header ornament & eyebrow
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9c7c3e';
  ctx.font = '400 44px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('✳', 500, 195);

  ctx.fillStyle = '#736b5c';
  ctx.font = '600 18px "Inter", sans-serif';
  ctx.fillText('SOFRA ART · OKUMA ODASI', 500, 250);

  // Main quote
  const cleanQuote = `“${normalizeQuote(quote)}”`;
  const fontSize = cleanQuote.length > 120 ? 50 : cleanQuote.length > 75 ? 58 : 66;
  ctx.font = `italic 400 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
  const lines = wrapLines(ctx, cleanQuote, 740);
  const lineHeight = Math.round(fontSize * 1.46);
  const blockHeight = lines.length * lineHeight;
  let y = Math.max(410, Math.round(750 - blockHeight / 2));

  ctx.fillStyle = '#181714';
  for (const line of lines) {
    ctx.fillText(line, 500, y);
    y += lineHeight;
  }

  // Divider line
  ctx.strokeStyle = 'rgba(24, 23, 20, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(390, 1235);
  ctx.lineTo(610, 1235);
  ctx.stroke();

  // Article title & brand stamp
  ctx.fillStyle = '#686051';
  ctx.font = '400 22px "Inter", sans-serif';
  ctx.fillText(normalizeQuote(title).slice(0, 60), 500, 1295);

  ctx.fillStyle = '#181714';
  ctx.font = '500 28px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('sofra ✳ ART', 500, 1352);

  ctx.fillStyle = '#8b6f38';
  ctx.font = '600 18px "Inter", sans-serif';
  ctx.fillText('sofrart.tr', 500, 1392);

  return canvas;
}

// Gentle zero-network Web Audio ambient room synthesizer
function createRoomAudio() {
  let ctx = null;
  let master = null;
  let activeNodes = [];
  let crackleTimer = null;
  let currentMode = 'silence';

  function stopNodes() {
    if (crackleTimer) {
      clearTimeout(crackleTimer);
      crackleTimer = null;
    }
    for (const node of activeNodes) {
      try { node.stop?.(); } catch {}
      try { node.disconnect?.(); } catch {}
    }
    activeNodes = [];
  }

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);
    return ctx;
  }

  function makeNoiseBuffer(audioCtx, seconds, brown) {
    const length = Math.floor(audioCtx.sampleRate * seconds);
    const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (brown) {
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.2;
      } else {
        last = 0.96 * last + 0.04 * white;
        data[i] = last * 2.1 + white * 0.14;
      }
    }
    return buffer;
  }

  function scheduleCrackle(audioCtx) {
    if (currentMode !== 'fireplace' || !master) return;
    crackleTimer = setTimeout(() => {
      if (currentMode !== 'fireplace' || !ctx) return;
      try {
        const osc = audioCtx.createOscillator();
        const filter = audioCtx.createBiquadFilter();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = 600 + Math.random() * 2200;
        filter.type = 'bandpass';
        filter.frequency.value = 1400 + Math.random() * 1600;
        const now = audioCtx.currentTime;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.045 * Math.random() + 0.015, now + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(master);
        osc.start(now);
        osc.stop(now + 0.06);
      } catch {}
      scheduleCrackle(audioCtx);
    }, 320 + Math.random() * 1400);
  }

  function play(mode) {
    currentMode = mode in SOUND_LABELS ? mode : 'silence';
    stopNodes();
    if (currentMode === 'silence') {
      if (master && ctx) {
        master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
      }
      return false;
    }

    const audioCtx = ensureContext();
    if (!audioCtx) return false;
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }

    const now = audioCtx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);

    if (currentMode === 'rain') {
      const src = audioCtx.createBufferSource();
      src.buffer = makeNoiseBuffer(audioCtx, 4, false);
      src.loop = true;
      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1150;
      const hp = audioCtx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 180;
      src.connect(lp);
      lp.connect(hp);
      hp.connect(master);
      src.start(now);
      activeNodes.push(src, lp, hp);
      master.gain.linearRampToValueAtTime(0.14, now + 1.1);
    } else if (currentMode === 'fireplace') {
      const src = audioCtx.createBufferSource();
      src.buffer = makeNoiseBuffer(audioCtx, 4, true);
      src.loop = true;
      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 260;
      src.connect(lp);
      lp.connect(master);
      src.start(now);
      activeNodes.push(src, lp);
      master.gain.linearRampToValueAtTime(0.22, now + 1.1);
      scheduleCrackle(audioCtx);
    } else if (currentMode === 'night') {
      // Soft evening breeze + gentle low harmonic pad
      const breeze = audioCtx.createBufferSource();
      breeze.buffer = makeNoiseBuffer(audioCtx, 5, true);
      breeze.loop = true;
      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 340;
      bp.Q.value = 1.6;
      const breezeGain = audioCtx.createGain();
      breezeGain.gain.value = 0.65;
      breeze.connect(bp);
      bp.connect(breezeGain);
      breezeGain.connect(master);
      breeze.start(now);

      const pad = audioCtx.createOscillator();
      pad.type = 'sine';
      pad.frequency.value = 110;
      const padGain = audioCtx.createGain();
      padGain.gain.value = 0.06;
      pad.connect(padGain);
      padGain.connect(master);
      pad.start(now);

      activeNodes.push(breeze, bp, breezeGain, pad, padGain);
      master.gain.linearRampToValueAtTime(0.14, now + 1.4);
    }

    return true;
  }

  return {
    play,
    stop: () => play('silence'),
    mode: () => currentMode,
  };
}

export function initReadingRoom() {
  const root = document.querySelector('[data-reading-room]');
  if (!root) return;
  const english=document.documentElement.lang==='en';
  const textFor=(tr,en)=>english?en:tr;
  const soundLabels=english?{silence:'SILENCE',rain:'RAIN',fireplace:'FIREPLACE',night:'NIGHT'}:SOUND_LABELS;

  let storage = null;
  try { storage = window.localStorage; } catch {}

  const slug = root.dataset.slug || location.pathname;
  const articleTitle = root.dataset.title || document.title;
  const articleUrl = root.dataset.url || location.href;
  const articleImage = root.dataset.image || 'https://sofrart.tr/images/quiet-lake.jpg';
  const defaultQuote = root.dataset.defaultQuote || '';

  const toastEl = document.querySelector('#rr-toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('visible'), 3000);
  }

  // 1. Reading progress bar
  const progressBar = document.querySelector('#reading-progress');
  const articleEl = document.querySelector('#article-start');
  function updateProgress() {
    if (!progressBar || !articleEl) return;
    const rect = articleEl.getBoundingClientRect();
    const total = Math.max(1, articleEl.offsetHeight - window.innerHeight * 0.45);
    const scrolled = Math.min(total, Math.max(0, -rect.top + window.innerHeight * 0.2));
    const pct = Math.min(100, Math.max(0, (scrolled / total) * 100));
    progressBar.style.width = `${pct.toFixed(1)}%`;
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();

  const typeSizes=[16,18,20];
  let sizeIndex=1;
  try{const size=Number(storage?.getItem(TYPE_KEY));if(typeSizes.includes(size))sizeIndex=typeSizes.indexOf(size);}catch{}
  const typeButtons=[...document.querySelectorAll('[data-action="type-size"]')];
  function setTypeSize(){
    document.documentElement.style.setProperty('--article-size',typeSizes[sizeIndex]+'px');
    typeButtons.forEach(b=>{b.disabled=b.dataset.delta==='-1'?sizeIndex===0:sizeIndex===typeSizes.length-1;});
    try{storage?.setItem(TYPE_KEY,String(typeSizes[sizeIndex]));}catch{}
  }
  typeButtons.forEach(b=>b.addEventListener('click',()=>{
    sizeIndex=Math.max(0,Math.min(typeSizes.length-1,sizeIndex+Number(b.dataset.delta)));
    setTypeSize();
  }));
  setTypeSize();

  // 3. Entry ritual & ambient room sound
  const roomAudio = createRoomAudio();
  let selectedSound = 'night';
  let audioStarted = false;
  const soundButtons = [...document.querySelectorAll('[data-sound]')];
  const soundLabelEl = document.querySelector('#active-sound-label');
  const soundToggleBtn = document.querySelector('[data-action="sound-toggle"]');

  function syncSoundUI() {
    soundButtons.forEach(btn => {
      const active = btn.dataset.sound === selectedSound;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    if (soundLabelEl) {
      soundLabelEl.textContent = soundLabels[selectedSound] || soundLabels.silence;
    }
    if (soundToggleBtn) {
      const playing = audioStarted && selectedSound !== 'silence';
      soundToggleBtn.textContent = playing ? `♪ ${soundLabels[selectedSound]} · ${textFor('Sustur','Mute')}` : (selectedSound === 'silence' ? textFor('♪ Sessizlik','♪ Silence') : `♪ ${soundLabels[selectedSound]} · ${textFor('Başlat','Play')}`);
    }
  }

  soundButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      selectedSound = btn.dataset.sound || 'silence';
      if (audioStarted) {
        roomAudio.play(selectedSound);
      }
      syncSoundUI();
    });
  });

  const ritual=document.querySelector('.ritual-section');
  const ritualPause=ritual?.querySelector('[data-action="ritual-pause"]');
  const ritualProgress=ritual?.querySelector('progress');
  const ritualStatus=ritual?.querySelector('[role="status"]');
  let ritualInterval;
  if(ritual){try{ritual.hidden=storage?.getItem(RITUAL_KEY)==='1';}catch{ritual.hidden=false;}}
  function dismissRitual(){
    if(!ritual)return;
    clearInterval(ritualInterval);
    ritual.hidden=true;
    try{storage?.setItem(RITUAL_KEY,'1');}catch{}
    const heading=articleEl?.querySelector('h1');
    heading?.setAttribute('tabindex','-1');
    heading?.focus({preventScroll:true});
  }
  ritual?.querySelector('[data-action="enter-room"]')?.addEventListener('click',dismissRitual);
  ritualPause?.addEventListener('click',()=>{
    const start=Date.now();
    ritualPause.disabled=true;
    if(ritualProgress)ritualProgress.hidden=false;
    ritualInterval=setInterval(()=>{
      const elapsed=Math.min(30,Math.floor((Date.now()-start)/1000));
      if(ritualProgress)ritualProgress.value=elapsed;
      if(elapsed===30){
        clearInterval(ritualInterval);
        if(ritualStatus)ritualStatus.textContent=textFor('Hazırsın. Kapı açık.','Ready. The door is open.');
      }
    },250);
  });

  soundToggleBtn?.addEventListener('click', () => {
    if (audioStarted && roomAudio.mode() !== 'silence') {
      audioStarted = false;
      roomAudio.stop();
      syncSoundUI();
      showToast('Oda sesi susturuldu.');
    } else {
      if (selectedSound === 'silence') selectedSound = 'night';
      audioStarted = true;
      roomAudio.play(selectedSound);
      syncSoundUI();
      showToast(`${textFor('Odanın sesi açıldı','Room sound')}: ${soundLabels[selectedSound]}.`);
    }
  });
  syncSoundUI();

  // 4. Gizli Defterim (Private local notebook) + Pinterest quote card sync
  let notebook = readList(storage, NOTEBOOK_KEY);
  const countEl = document.querySelector('#notebook-count');
  const cardQuoteEl = document.querySelector('#quote-card-text');
  const pinLinkEl = document.querySelector('#pin-save-link');
  const dialogEl = document.querySelector('#notebook-dialog');
  const notebookListEl = document.querySelector('#notebook-list');

  function syncQuoteButtons() {
    const savedSet = new Set(notebook.map(item => item.text));
    document.querySelectorAll('[data-save-quote]').forEach(el => {
      const text = normalizeQuote(el.dataset.saveQuote);
      const isSaved = savedSet.has(text);
      el.classList.toggle('saved', isSaved);
      if (el.tagName === 'BUTTON') {
        el.setAttribute('aria-pressed', String(isSaved));
        el.textContent = isSaved ? textFor('✓ Defterde','✓ Saved') : textFor('+ Gizli Deftere al','+ Save to notebook');
      }
    });
  }

  function syncQuoteCard() {
    const activeQuote = latestQuoteForCard(notebook, defaultQuote);
    if (cardQuoteEl) cardQuoteEl.textContent = `“${activeQuote}”`;
    if (pinLinkEl) {
      pinLinkEl.href = buildPinterestShareUrl({ url: articleUrl, media: articleImage, quote: activeQuote });
    }
  }

  function renderNotebookDrawer() {
    if (countEl) countEl.textContent = String(notebook.length);
    if (!notebookListEl) return;
    notebookListEl.innerHTML = '';
    if (!notebook.length) {
      const empty = document.createElement('p');
      empty.className = 'notebook-empty';
      empty.textContent = textFor('Henüz bir cümle almadın. Yazıdaki altın çizgili cümlelere dokunduğunda burada yalnızca senin görebileceğin şekilde birikir.','Tap the gold underlined lines in an article to keep them here, just for you.');
      notebookListEl.append(empty);
      return;
    }

    [...notebook].reverse().forEach(entry => {
      const item = document.createElement('div');
      item.className = 'notebook-item';

      const bq = document.createElement('blockquote');
      bq.textContent = `“${entry.text}”`;

      const meta = document.createElement('div');
      meta.className = 'notebook-item-meta';

      const source = document.createElement('span');
      source.textContent = entry.title || 'Sofra Art';

      const actions = document.createElement('div');
      actions.className = 'notebook-item-actions';

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.textContent = textFor('Kopyala','Copy');
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(`“${entry.text}” — Sofra Art (sofrart.tr)`);
          showToast(textFor('Cümle panoya kopyalandı.','Line copied.'));
        } catch {
          showToast(textFor('Panoya kopyalanamadı.','Could not copy.'));
        }
      });

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.textContent = textFor('Çıkar','Remove');
      removeBtn.addEventListener('click', () => {
        notebook = notebook.filter(n => n.text !== entry.text);
        writeJson(storage, NOTEBOOK_KEY, notebook);
        syncNotebookAll();
      });

      actions.append(copyBtn, removeBtn);
      meta.append(source, actions);
      item.append(bq, meta);
      notebookListEl.append(item);
    });
  }

  function syncNotebookAll() {
    syncQuoteButtons();
    syncQuoteCard();
    renderNotebookDrawer();
  }

  document.querySelectorAll('[data-save-quote]').forEach(el => {
    el.addEventListener('click', () => {
      const res = toggleNotebookEntry(notebook, {
        text: el.dataset.saveQuote,
        slug,
        title: articleTitle,
      });
      notebook = res.entries;
      writeJson(storage, NOTEBOOK_KEY, notebook);
      syncNotebookAll();
      showToast(res.saved ? textFor('Gizli Defterine alındı.','Saved to your private notebook.') : textFor('Gizli Defterinden çıkarıldı.','Removed from your private notebook.'));
    });
  });

  document.querySelector('[data-action="open-notebook"]')?.addEventListener('click', () => {
    renderNotebookDrawer();
    dialogEl?.showModal();
  });

  dialogEl?.addEventListener('click', e => {
    if (e.target === dialogEl || e.target.closest('[data-action="close-notebook"]')) dialogEl.close();
  });

  document.querySelector('[data-action="export-notebook"]')?.addEventListener('click', () => {
    if (!notebook.length) {
      showToast(textFor('Defterinde henüz indirilecek cümle yok.','There are no saved lines to download yet.'));
      return;
    }
    const content = notebook.map((n, i) => `${i + 1}. “${n.text}”\n   — ${n.title} (sofrart.tr)`).join('\n\n');
    const blob = new Blob([`SOFRA ART · ${textFor('GİZLİ DEFTERİM','PRIVATE NOTEBOOK')}\n\n${content}\n`], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sofra-gizli-defterim.txt';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Gizli Defterin indirildi.');
  });

  document.querySelector('[data-action="download-card"]')?.addEventListener('click', async () => {
    const activeQuote = latestQuoteForCard(notebook, defaultQuote);
    try {
      if (document.fonts?.ready) await document.fonts.ready;
      const canvas = renderPinterestCardCanvas(document, { quote: activeQuote, title: articleTitle });
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('CANVAS_EMPTY');
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `sofra-alinti-${slug.replace(/[^a-z0-9-]/gi, '').slice(0, 24) || 'karti'}.png`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Kart cebinde.');
    } catch {
      showToast('Kart indirilemedi. Birazdan yeniden dene.');
    }
  });

  syncNotebookAll();

  // 5. 30-Second Light Pause
  const pauseCard = document.querySelector('#light-pause');
  const timerEl = document.querySelector('#light-timer');
  const pauseBtn = document.querySelector('[data-action="pause-toggle"]');
  const resetBtn = document.querySelector('[data-action="pause-reset"]');
  let remaining = 30;
  let intervalId = null;

  function renderPause() {
    if (!pauseCard || !timerEl || !pauseBtn) return;
    if (remaining <= 0) {
      pauseCard.classList.remove('running');
      pauseCard.classList.add('done');
      timerEl.textContent = textFor('✳ · Buradasın.','✳ · You’re here.');
      pauseBtn.textContent = 'Yeniden dene';
      if (resetBtn) resetBtn.hidden = true;
      return;
    }
    pauseCard.classList.remove('done');
    timerEl.textContent = String(remaining);
    pauseBtn.textContent = intervalId ? textFor('Duraklat','Pause') : (remaining < 30 ? textFor('Devam et','Resume') : textFor('Başlat','Start'));
    if (resetBtn) resetBtn.hidden = remaining === 30;
  }

  function stopPauseTimer() {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    pauseCard?.classList.remove('running');
  }

  pauseBtn?.addEventListener('click', () => {
    if (remaining <= 0) {
      remaining = 30;
    }
    if (intervalId) {
      stopPauseTimer();
      renderPause();
      return;
    }
    pauseCard?.classList.add('running');
    intervalId = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        stopPauseTimer();
        remaining = 0;
        showToast(textFor('Hazırsın. Kapı açık.','Ready. The door is open.'));
      }
      renderPause();
    }, 1000);
    renderPause();
  });

  resetBtn?.addEventListener('click', () => {
    stopPauseTimer();
    remaining = 30;
    renderPause();
  });
  renderPause();

  // 6. Mühür Bırak (Private seal per article, zero vanity counts)
  const seals = readMap(storage, SEALS_KEY);
  const sealButtons = [...document.querySelectorAll('[data-seal]')];
  const sealCaption = document.querySelector('#seal-caption');

  function syncSeals() {
    const activeSeal = seals[slug] || '';
    sealButtons.forEach(btn => {
      const stamped = btn.dataset.seal === activeSeal;
      btn.classList.toggle('stamped', stamped);
      btn.setAttribute('aria-pressed', String(stamped));
    });
    if (sealCaption) {
      sealCaption.textContent = activeSeal
        ? english?'Your seal is saved on this page.':`Mührün bu sayfada kaldı: ${activeSeal}.`
        : textFor('Okuduktan sonra hangisi sana yakınsa ona bas.','Choose the feeling that stayed with you.');
    }
  }

  sealButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const value = btn.dataset.seal || '';
      seals[slug] = seals[slug] === value ? '' : value;
      writeJson(storage, SEALS_KEY, seals);
      syncSeals();
      if(seals[slug]){
        if(defaultQuote && !notebook.some(entry=>entry.text===defaultQuote)){
          notebook=[...notebook,{text:defaultQuote,slug,title:articleTitle}];
          writeJson(storage,NOTEBOOK_KEY,notebook);
          syncNotebookAll();
        }
        showToast(textFor('Mühürlendi. Gizli Defterine eklendi.','Stamped and added to your private notebook.'));
      }
    });
  });
  syncSeals();

  const sentenceForm=document.querySelector('#table-sentence-form');
  sentenceForm?.addEventListener('submit',event=>{
    event.preventDefault();
    const text=normalizeQuote(new FormData(sentenceForm).get('sentence'));
    if(!text || text.length>160)return;
    try{
      sessionStorage.setItem('sofra-night-draft',text);
      location.href='/#gece-masasi';
    }catch{showToast(textFor('Cümleyi taşımak için Gece Masası’nı açabilirsin.','Open the Night Table to share your line.'));}
  });

}

if (typeof document !== 'undefined' && document.querySelector('[data-reading-room]')) {
  import('/clock-theme.js').then(()=>import('/night-clock.js'));
  let english=false;
  try { english = localStorage.getItem('sofra-lang') === 'en'; } catch {}
  if(english){
    document.documentElement.lang='en';
    import('/page-language.js').then(m=>m.applyEnglish()).finally(initReadingRoom);
  } else initReadingRoom();
}
