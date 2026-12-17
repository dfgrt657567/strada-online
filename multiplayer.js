(() => {
  const CAR_COLORS = [
    { name: 'Corsa Red', hex: '#b82520' },
    { name: 'Cobalt Blue', hex: '#235988' },
    { name: 'Emerald', hex: '#1d6b4b' },
    { name: 'Sunset Gold', hex: '#c78a1e' },
    { name: 'Obsidian', hex: '#1e2229' },
    { name: 'Pearl White', hex: '#d8dde3' },
    { name: 'Violet', hex: '#5f2d82' },
  ];

  const NEON_COLORS = [
    { name: 'Off', hex: '' },
    { name: 'Cyan', hex: '#00e5ff' },
    { name: 'Pink', hex: '#ff2a6d' },
    { name: 'Green', hex: '#39ff14' },
    { name: 'Purple', hex: '#bc13fe' },
  ];

  const EMOTES = { 1: 'Race?', 2: 'Follow me!', 3: 'Wait up!', 4: 'Nice drift!' };

  function playHorn() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = playHorn.ctx || (playHorn.ctx = new Ctx());
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      for (const freq of [392, 493.88]) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.07, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
      }
    } catch {}
  }

  function injectStyles() {
    const css = `
      #mpHudPill{position:fixed;top:14px;right:14px;z-index:9990;display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:rgba(12,17,22,.82);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.16);color:#f3f6f8;font:600 13px/1 system-ui,sans-serif;cursor:pointer;user-select:none;box-shadow:0 6px 20px rgba(0,0,0,.35)}
      #mpHudPill:hover{border-color:#6cccf6}
      #mpHudDot{width:8px;height:8px;border-radius:50%;background:#f59e0b}
      #mpHudDot.on{background:#22c55e;box-shadow:0 0 8px #22c55e}
      #mpPanel{position:fixed;top:56px;right:14px;z-index:9990;width:min(340px,92vw);max-height:82vh;overflow:auto;padding:16px;border-radius:14px;background:rgba(12,17,22,.92);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.15);color:#f3f6f8;font:500 13px/1.4 system-ui,sans-serif;box-shadow:0 16px 40px rgba(0,0,0,.55)}
      #mpPanel[hidden]{display:none}
      #mpPanel h3{margin:0 0 10px;font-size:15px;display:flex;justify-content:space-between;align-items:center}
      #mpPanel h3 small{font-size:10px;letter-spacing:.1em;color:#6cccf6}
      .mpSec{display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:10px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);margin-bottom:10px}
      .mpTwo{display:grid;grid-template-columns:1.3fr .9fr;gap:8px}
      .mpLbl{display:flex;flex-direction:column;gap:4px;font-size:11px;text-transform:uppercase;letter-spacing:.07em;color:rgba(255,255,255,.62)}
      .mpIn{width:100%;box-sizing:border-box;padding:8px 10px;border-radius:7px;border:1px solid rgba(255,255,255,.18);background:rgba(0,0,0,.45);color:#fff;font:600 13px/1.2 system-ui,sans-serif;outline:none}
      .mpIn:focus{border-color:#6cccf6}
      .mpSwatches{display:flex;gap:7px;flex-wrap:wrap}
      .mpSw{width:22px;height:22px;border-radius:50%;border:2px solid rgba(255,255,255,.25);cursor:pointer}
      .mpSw.active{border-color:#fff;box-shadow:0 0 0 2px #6cccf6}
      .mpNeons{display:flex;gap:5px;flex-wrap:wrap}
      .mpNb{padding:4px 8px;border-radius:6px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#dfe8f0;font:600 11px/1 system-ui,sans-serif;cursor:pointer}
      .mpNb.active{border-color:#00e5ff;background:rgba(0,229,255,.22);color:#fff}
      .mpRow{display:flex;align-items:center;gap:6px;font-size:13px}
      .mpRow i{width:9px;height:9px;border-radius:50%;display:inline-block}
      .mpBtn{padding:6px 10px;border-radius:7px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.09);color:#fff;font:600 12px/1.1 system-ui,sans-serif;cursor:pointer}
      .mpBtn:hover{background:rgba(255,255,255,.18)}
      .mpBtn.pri{background:#235988;border-color:#6cccf6}
      .mpSmBtn{margin-left:auto;padding:3px 7px;border-radius:5px;border:1px solid rgba(108,204,246,.5);background:rgba(35,89,136,.45);color:#fff;font:600 11px/1 system-ui,sans-serif;cursor:pointer}
      #mpChatBar{position:fixed;left:18px;bottom:84px;z-index:9990;width:min(350px,84vw)}
      #mpChatIn{width:100%;padding:10px 14px;border-radius:10px;border:1px solid #6cccf6;background:rgba(10,15,20,.9);color:#fff;font:600 14px/1.2 system-ui,sans-serif;outline:none}
      #mpBanner{position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:9989;padding:7px 14px;border-radius:999px;background:rgba(10,15,20,.82);border:1px solid rgba(108,204,246,.45);color:#6cccf6;font:700 12px/1 system-ui,sans-serif;pointer-events:none}
      #mpBanner[hidden]{display:none}
      #mpHelpBar{position:fixed;left:14px;bottom:14px;z-index:9988;display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:6px 11px;border-radius:8px;background:rgba(10,15,20,.72);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.12);color:rgba(255,255,255,.82);font:500 11px/1.2 system-ui,sans-serif;pointer-events:auto}
      #mpHelpBar kbd{padding:2px 5px;border-radius:4px;background:rgba(255,255,255,.14);color:#6cccf6;font:700 10px/1 system-ui,sans-serif}
      #mpHelpClose{background:none;border:none;color:rgba(255,255,255,.5);cursor:pointer;font-size:13px;padding:0 2px}
    `;
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
  }

  function startMultiplayer() {
    const app = window.app;
    const game = window.game;
    const state = window.state;
    const hooks = window.__strada;
    window.__freeRoam = true;

    // Prevent mouse clicks on the side from triggering or sticking touch pedals ([data-hold])
    if (app.input?.deck?.begin) {
      const origDeckBegin = app.input.deck.begin.bind(app.input.deck);
      app.input.deck.begin = function (ev, node) {
        if (ev?.pointerType === 'mouse') return;
        return origDeckBegin(ev, node);
      };
    }
    window.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'mouse' && app.input?.deck?.active?.size) {
        app.input.deck.active.clear();
      }
    });

    injectStyles();

    const saved = (() => {
      try { return JSON.parse(localStorage.getItem('strada_mp') || '{}'); } catch { return {}; }
    })();

    let myName = String(saved.name || 'Driver-' + Math.floor(100 + Math.random() * 900)).slice(0, 18);
    let myColor = saved.color || CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)].hex;
    let myPlate = String(saved.plate || 'TANU').slice(0, 8).toUpperCase() || 'TANU';
    let myNeon = typeof saved.neon === 'string' ? saved.neon : '';

    function applyLocalPaint() {
      try {
        app.prefs.paints[state.carId] = myColor;
        if (app.prefs.assist === 'off') {
          app.prefs.assist = 'tour';
          app.applyPrefs();
          app.save();
        }
        state.autopilot = false;
        app.applyDesign();
      } catch {}
    }
    applyLocalPaint();

    const remotes = new Map(); // id -> { id, name, color, plate, neon, carId, cur, target, idleTime }
    const parkedCars = new Map(); // carId -> { id, carId, d, l, yaw, color, createdAt }
    let ws = null;
    let status = 'disconnected';
    let roomCode = null;
    let playerId = null;
    let ridingId = null;
    let records = { topSpeed: null, bestDrift: null };
    let myBestSpeed = 0;
    let driftScore = 0;
    let myBestDrift = 0;
    let race = null;
    let carSeq = 1;
    let localIdle = 0;
    let lastTime = performance.now();
    let sendAcc = 0;

    function toast(msg, sec = 2.5) {
      try { app.hud.toast(msg, sec); } catch {}
    }

    function saveProfile() {
      try { localStorage.setItem('strada_mp', JSON.stringify({ name: myName, color: myColor, plate: myPlate, neon: myNeon })); } catch {}
    }

    function send(obj) {
      if (ws && ws.readyState === 1) ws.send(JSON.stringify(obj));
    }

    // Build UI
    const pill = document.createElement('div');
    pill.id = 'mpHudPill';
    pill.innerHTML = '<span id="mpHudDot"></span><span id="mpHudTxt">Connecting...</span>';
    document.body.appendChild(pill);

    const banner = document.createElement('div');
    banner.id = 'mpBanner';
    banner.hidden = true;
    document.body.appendChild(banner);

    const panel = document.createElement('div');
    panel.id = 'mpPanel';
    panel.hidden = true;
    document.body.appendChild(panel);

    const chatBar = document.createElement('div');
    chatBar.id = 'mpChatBar';
    chatBar.hidden = true;
    chatBar.innerHTML = '<input id="mpChatIn" maxlength="120" placeholder="Type message & press Enter..." autocomplete="off">';
    document.body.appendChild(chatBar);
    const chatIn = document.getElementById('mpChatIn');

    const helpBar = document.createElement('div');
    helpBar.id = 'mpHelpBar';
    helpBar.innerHTML = '<span><kbd>O</kbd> Online / Cars</span><span><kbd>C</kbd> Camera</span><span><kbd>F</kbd> Walk</span><span><kbd>T</kbd> Chat</span><span><kbd>V</kbd> Spawn Car</span><span><kbd>E</kbd> Ride</span><span><kbd>Drag</kbd> 360° Look</span><button id="mpHelpClose" title="Hide">×</button>';
    document.body.appendChild(helpBar);
    document.getElementById('mpHelpClose').onclick = () => { helpBar.style.display = 'none'; };

    function updatePill() {
      const dot = document.getElementById('mpHudDot');
      const txt = document.getElementById('mpHudTxt');
      if (roomCode) {
        dot.classList.add('on');
        txt.textContent = `${remotes.size + 1} ONLINE · MENU (O) · MADE BY TANU`;
      } else {
        dot.classList.remove('on');
        txt.textContent = 'Connecting... · MENU (O)';
      }
    }

    function renderPanel() {
      if (panel.hidden) return;
      const activeId = document.activeElement?.id;
      if (activeId === 'mpNameIn' || activeId === 'mpPlateIn') return;

      const carBtns = [
        { id: 0, name: 'Corsa 6S' },
        { id: 1, name: 'Falco R (702HP)' },
        { id: 2, name: 'Strale 82' },
      ].map((c) => `<button type="button" class="mpNb ${state.carId === c.id ? 'active' : ''}" data-car="${c.id}">${c.name}</button>`).join('');
      const swatches = CAR_COLORS.map((c) => `<button type="button" class="mpSw ${myColor === c.hex ? 'active' : ''}" data-c="${c.hex}" title="${c.name}" style="background:${c.hex}"></button>`).join('');
      const neons = NEON_COLORS.map((n) => `<button type="button" class="mpNb ${myNeon === n.hex ? 'active' : ''}" data-n="${n.hex}">${n.name}</button>`).join('');
      const friendsHtml = [...remotes.values()].map((f) =>
        `<div class="mpRow"><i style="background:${f.color}"></i><span>${f.name}</span><button type="button" class="mpSmBtn" data-tp="${f.id}">TP</button><button type="button" class="mpSmBtn" data-ride="${f.id}">${ridingId === f.id ? 'Exit' : 'Ride'}</button></div>`
      ).join('') || '<div style="opacity:.55;font-size:12px">Waiting for friends to open link...</div>';

      const recTop = records.topSpeed ? `${records.topSpeed.name} (${records.topSpeed.value} km/h)` : '—';
      const recDrift = records.bestDrift ? `${records.bestDrift.name} (${records.bestDrift.value})` : '—';

      panel.innerHTML = `
        <h3>STRADA ONLINE <small>MADE BY TANU</small></h3>
        <div class="mpSec">
          <div class="mpTwo">
            <label class="mpLbl">Driver Name<input id="mpNameIn" class="mpIn" maxlength="18" value="${myName.replace(/"/g, '&quot;')}"></label>
            <label class="mpLbl">Plate<input id="mpPlateIn" class="mpIn" maxlength="8" style="text-transform:uppercase" value="${myPlate.replace(/"/g, '&quot;')}"></label>
          </div>
          <div class="mpLbl">Select Car<div class="mpNeons">${carBtns}</div></div>
          <div class="mpLbl">Car Color<div class="mpSwatches">${swatches}</div></div>
          <div class="mpLbl">Night Neon<div class="mpNeons">${neons}</div></div>
        </div>
        <div class="mpSec">
          <div class="mpRow" style="justify-content:space-between"><b>Drivers (${remotes.size + 1})</b><button type="button" class="mpBtn" id="mpCopyBtn">Copy Link</button></div>
          ${friendsHtml}
        </div>
        <div class="mpSec">
          <div class="mpRow">
            <select id="mpRaceDest" class="mpIn" style="flex:1">
              <option value="3000">Race to 3 km</option>
              <option value="6000">Race to 6 km</option>
              <option value="12000">Race to 12 km</option>
              <option value="23500">Race to Punta Stella (23.5 km)</option>
            </select>
            <button type="button" class="mpBtn pri" id="mpRaceBtn">Start Race</button>
          </div>
          <div class="mpRow" style="justify-content:space-between">
            <button type="button" class="mpBtn" id="mpSpawnBtn">Spawn Car (V)</button>
            ${ridingId ? '<button type="button" class="mpBtn pri" id="mpExitRideBtn">Exit Ride (E)</button>' : ''}
          </div>
          <div style="font-size:11px;opacity:.75">Top Speed: <b style="color:#6cccf6">${recTop}</b><br>Best Drift: <b style="color:#6cccf6">${recDrift}</b></div>
        </div>
        <div style="font-size:11px;opacity:.6">Keys: O Menu · T Chat · 1-4 Callouts · G Horn · V Spawn · E Ride · N Neon</div>
      `;

      const nameIn = document.getElementById('mpNameIn');
      const plateIn = document.getElementById('mpPlateIn');
      if (nameIn) nameIn.oninput = () => { myName = nameIn.value.trim().slice(0, 18) || 'Driver'; saveProfile(); sendProfile(); };
      if (plateIn) plateIn.oninput = () => { myPlate = plateIn.value.trim().toUpperCase().slice(0, 8) || 'TANU'; saveProfile(); sendProfile(); };

      for (const b of panel.querySelectorAll('[data-car]')) {
        b.onclick = async () => {
          const cid = Number(b.dataset.car);
          toast('Loading car...');
          await app.select(cid);
          applyLocalPaint();
          sendProfile();
          renderPanel();
          toast('Selected ' + b.textContent);
        };
      }
      for (const b of panel.querySelectorAll('[data-c]')) {
        b.onclick = () => { myColor = b.dataset.c; applyLocalPaint(); saveProfile(); sendProfile(); renderPanel(); };
      }
      for (const b of panel.querySelectorAll('[data-n]')) {
        b.onclick = () => { myNeon = b.dataset.n; saveProfile(); sendProfile(); renderPanel(); };
      }
      for (const b of panel.querySelectorAll('[data-tp]')) {
        b.onclick = () => teleportTo(b.dataset.tp);
      }
      for (const b of panel.querySelectorAll('[data-ride]')) {
        b.onclick = () => {
          const id = b.dataset.ride;
          if (ridingId === id) ridingId = null;
          else ridingId = id;
          toast(ridingId ? 'Riding with ' + (remotes.get(id)?.name || 'Friend') + ' (E to exit)' : 'Exited ride');
          renderPanel();
        };
      }
      const copyBtn = document.getElementById('mpCopyBtn');
      if (copyBtn) copyBtn.onclick = () => { navigator.clipboard?.writeText(location.origin + location.pathname); toast('Game link copied!'); };
      const raceBtn = document.getElementById('mpRaceBtn');
      if (raceBtn) raceBtn.onclick = () => { send({ type: 'race_start', targetD: Number(document.getElementById('mpRaceDest').value) }); panel.hidden = true; };
      const spawnBtn = document.getElementById('mpSpawnBtn');
      if (spawnBtn) spawnBtn.onclick = () => spawnExtraCar();
      const exitRideBtn = document.getElementById('mpExitRideBtn');
      if (exitRideBtn) exitRideBtn.onclick = () => { ridingId = null; renderPanel(); };
    }

    function sendProfile() {
      send({ type: 'profile', name: myName, color: myColor, plate: myPlate, neon: myNeon, carId: state.carId });
    }

    function teleportTo(id) {
      const f = remotes.get(id);
      if (!f) return;
      state.d = Math.max(0, f.cur.d - 8);
      state.l = f.cur.l;
      state.vel = 0;
      toast('Teleported to ' + f.name);
      panel.hidden = true;
    }

    function spawnExtraCar() {
      const n = carSeq++;
      const id = (playerId || 'loc') + '-c' + n;
      const baseD = walking ? walkD : state.d;
      const baseL = walking ? walkL : state.l;
      const car = {
        id,
        carId: state.carId,
        d: Math.max(0, baseD + 6 + (n % 4) * 5.5),
        l: baseL + (n % 2 === 0 ? -2.6 : 2.6),
        yaw: 0,
        color: myColor,
        createdAt: Date.now(),
      };
      parkedCars.set(id, car);
      send({ type: 'spawn_car', car });
      toast(`Spawned Car #${n} (Total: ${parkedCars.size} · 2m idle despawn)`);
    }

    pill.onclick = () => { panel.hidden = !panel.hidden; if (!panel.hidden) renderPanel(); };

    function connect() {
      if (ws && (ws.readyState === 0 || ws.readyState === 1)) return;
      const proto = location.protocol === 'https:' ? 'wss://' : 'ws://';
      status = 'connecting';
      try { ws = new WebSocket(proto + location.host); } catch { status = 'disconnected'; return; }

      ws.onopen = () => {
        status = 'connected';
        send({ type: 'join', code: 'PUBLIC', name: myName, color: myColor, plate: myPlate, neon: myNeon, carId: state.carId });
      };

      ws.onmessage = (ev) => {
        let m;
        try { m = JSON.parse(ev.data); } catch { return; }
        if (m.type === 'joined') {
          remotes.clear();
          parkedCars.clear();
          roomCode = m.code;
          playerId = m.id;
          if (m.records) records = m.records;
          for (const p of m.players || []) {
            remotes.set(p.id, {
              id: p.id, name: p.name, color: p.color, plate: p.plate, neon: p.neon, carId: p.carId || 0,
              cur: { d: p.state?.d ?? 12, l: p.state?.l ?? -1.38, yaw: p.state?.yaw ?? 0, speed: p.state?.speed ?? 0, steer: p.state?.steer ?? 0, brake: 0, lamps: 0 },
              target: { d: p.state?.d ?? 12, l: p.state?.l ?? -1.38, yaw: p.state?.yaw ?? 0, speed: p.state?.speed ?? 0, steer: p.state?.steer ?? 0, brake: 0, lamps: 0 },
              idleTime: 0,
            });
          }
          for (const c of m.parkedCars || []) parkedCars.set(c.id, { ...c, createdAt: c.lastUsed || Date.now() });
          if (typeof m.weather === 'number') { app.prefs.weather = m.weather % 4; app.applyPrefs(); app.invalidate(); }
          toast('Online! Press O (or click top-right) for Cars, Name & Friends', 4);
          updatePill(); renderPanel();
        } else if (m.type === 'player_join') {
          const p = m.player;
          remotes.set(p.id, {
            id: p.id, name: p.name, color: p.color, plate: p.plate, neon: p.neon, carId: p.carId || 0,
            cur: { d: 12, l: -1.38, yaw: 0, speed: 0, steer: 0, brake: 0, lamps: 0 },
            target: { d: 12, l: -1.38, yaw: 0, speed: 0, steer: 0, brake: 0, lamps: 0 },
            idleTime: 0,
          });
          toast(p.name + ' joined!', 2.5);
          updatePill(); renderPanel();
        } else if (m.type === 'player_leave') {
          const old = remotes.get(m.id);
          if (old) toast(old.name + ' left', 2);
          if (ridingId === m.id) ridingId = null;
          remotes.delete(m.id);
          updatePill(); renderPanel();
        } else if (m.type === 'state' && m.state) {
          const f = remotes.get(m.id);
          if (f) {
            Object.assign(f.target, m.state);
            if (typeof m.state.carId === 'number') f.carId = m.state.carId;
          }
        } else if (m.type === 'profile') {
          const f = remotes.get(m.id);
          if (f) {
            if (m.name) f.name = m.name;
            if (m.color) f.color = m.color;
            if (typeof m.plate === 'string') f.plate = m.plate;
            if (typeof m.neon === 'string') f.neon = m.neon;
            if (typeof m.carId === 'number') f.carId = m.carId;
            renderPanel();
          }
        } else if (m.type === 'weather') {
          if (typeof m.weather === 'number') {
            app.prefs.weather = m.weather % 4;
            app.applyPrefs();
            app.invalidate();
            toast((m.by || 'Server') + ' changed weather', 2.5);
          }
        } else if (m.type === 'chat') {
          toast(m.name + ': ' + m.text, 3.5);
        } else if (m.type === 'horn') {
          playHorn();
        } else if (m.type === 'spawn_car' && m.car) {
          parkedCars.set(m.car.id, { ...m.car, createdAt: Date.now() });
        } else if (m.type === 'despawn_car') {
          parkedCars.delete(m.carId);
        } else if (m.type === 'records' && m.records) {
          records = m.records;
          renderPanel();
        } else if (m.type === 'race_start') {
          race = { targetD: m.targetD, startAt: m.startAt, finished: false, finishMs: 0 };
          toast((m.starter || 'Friend') + ' started race to ' + (m.targetD / 1000).toFixed(1) + ' km!', 3);
        } else if (m.type === 'race_finish') {
          toast('#' + m.place + ' ' + m.name + ' finished in ' + (m.timeMs / 1000).toFixed(2) + 's!', 4);
          if (m.id === playerId && race) {
            race.finished = true;
            race.finishMs = m.timeMs;
            setTimeout(() => { race = null; }, 7000);
          }
        }
      };

      ws.onclose = () => {
        status = 'disconnected';
        roomCode = null;
        ridingId = null;
        remotes.clear();
        updatePill();
        setTimeout(() => { if (status === 'disconnected') connect(); }, 2500);
      };
    }

    // Keyboard shortcuts
    chatIn.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') {
        const t = chatIn.value.trim();
        if (t) send({ type: 'chat', text: t });
        chatIn.value = '';
        chatBar.hidden = true;
      } else if (e.key === 'Escape') {
        chatIn.value = '';
        chatBar.hidden = true;
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'SELECT') return;
      const k = e.code;
      if (k === 'KeyO') { e.stopImmediatePropagation(); panel.hidden = !panel.hidden; if (!panel.hidden) renderPanel(); }
      else if (k === 'KeyT') { e.preventDefault(); e.stopImmediatePropagation(); chatBar.hidden = false; chatIn.focus(); }
      else if (k === 'KeyG') { e.stopImmediatePropagation(); playHorn(); send({ type: 'horn' }); }
      else if (k === 'KeyV') { e.stopImmediatePropagation(); spawnExtraCar(); }
      else if (k === 'KeyN') { e.stopImmediatePropagation(); myNeon = myNeon ? '' : '#00e5ff'; saveProfile(); sendProfile(); toast('Neon: ' + (myNeon ? 'ON' : 'OFF')); renderPanel(); }
      else if (k === 'KeyF') {
        e.stopImmediatePropagation();
        if (!walking) {
          if (Math.abs(state.kmh || 0) > 12) { toast('Slow down to exit car!'); return; }
          walking = true;
          orbitActive = false;
          walkD = state.d;
          walkL = state.l + 2.2;
          walkYaw = (hooks?.heading ? hooks.heading(state.d) : 0);
          walkPitch = 0.05;
          toast('Walking mode! WASD to walk · Drag to look · F to enter car');
        } else {
          let entered = false;
          const dist = Math.hypot(walkD - state.d, walkL - state.l);
          if (!carDespawned && dist <= 7) {
            walking = false;
            state.vel = 0;
            entered = true;
            toast('Entered car');
          } else {
            for (const [cid, pc] of parkedCars) {
              if (Math.hypot(walkD - pc.d, walkL - pc.l) <= 7) {
                state.d = pc.d; state.l = pc.l; state.vel = 0;
                parkedCars.delete(cid);
                send({ type: 'despawn_car', carId: cid });
                walking = false; carDespawned = false; localIdle = 0;
                if (game.car) game.car.visible = true;
                entered = true;
                toast('Entered spawned car!');
                break;
              }
            }
          }
          if (!entered) toast('Walk closer to a car (or press V to spawn new car)');
        }
      } else if (k === 'KeyE') {
        e.stopImmediatePropagation();
        if (ridingId) { ridingId = null; toast('Exited ride'); renderPanel(); return; }
        let best = null, bestD = 12;
        for (const f of remotes.values()) {
          const dist = Math.hypot(f.cur.d - state.d, f.cur.l - state.l);
          if (dist < bestD) { bestD = dist; best = f; }
        }
        if (best) { ridingId = best.id; toast('Riding with ' + best.name + ' (Press E to exit)'); renderPanel(); }
      } else if (k === 'Digit1' || k === 'Digit2' || k === 'Digit3' || k === 'Digit4') {
        e.stopImmediatePropagation();
        const msg = EMOTES[+k.slice(-1)];
        if (msg) { toast(myName + ': ' + msg, 2.5); send({ type: 'chat', text: msg }); }
      } else if (k === 'KeyC') {
        orbitActive = false;
        inYaw = 0;
        inPitch = 0;
      }
    }, true);

    // 360° Mouse Drag 3D Orbit Camera + Interior Cockpit Look + Walk Mode + Scroll Zoom
    let orbitActive = false, dragging = false, lastX = 0, lastY = 0;
    let orbitYaw = 0.6, orbitPitch = 0.28, orbitDist = 6.2;
    let inYaw = 0, inPitch = 0;
    let walking = false, walkD = 0, walkL = 0, walkYaw = 0, walkPitch = 0.05, carDespawned = false;
    const walkKeys = new Set();
    const walkBlockCodes = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight']);
    window.addEventListener('keydown', (e) => {
      if (walking && walkBlockCodes.has(e.code)) {
        walkKeys.add(e.code);
        e.stopImmediatePropagation();
      }
    }, true);
    window.addEventListener('keyup', (e) => {
      walkKeys.delete(e.code);
      if (walking && walkBlockCodes.has(e.code)) e.stopImmediatePropagation();
    }, true);
    const canvas = document.getElementById('world');
    window.addEventListener('mousedown', (e) => {
      if (e.button !== 0 && e.button !== 2) return;
      const el = e.target;
      if (el && (el.closest('#mpPanel,#mpHudPill,#mpChatBar,#mpHelpBar') || ['BUTTON', 'INPUT', 'SELECT', 'A'].includes(el.tagName))) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    });
    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      if (walking) {
        walkYaw -= dx * 0.005;
        walkPitch = Math.max(-0.6, Math.min(0.8, walkPitch - dy * 0.004));
        return;
      }
      if (game.camIndex === 4) {
        inYaw = Math.max(-1.25, Math.min(1.25, inYaw - dx * 0.006));
        inPitch = Math.max(-0.35, Math.min(0.45, inPitch - dy * 0.005));
        app.invalidate();
        return;
      }
      if (Math.abs(dx) + Math.abs(dy) > 0) {
        orbitActive = true;
        if (game.camIndex >= 2) game.camIndex = 0;
      }
      orbitYaw -= dx * 0.006;
      orbitPitch = Math.max(0.08, Math.min(1.15, orbitPitch + dy * 0.005));
    });
    window.addEventListener('mouseup', () => { dragging = false; });
    window.addEventListener('dblclick', (e) => {
      if (e.target?.closest('#mpPanel,#mpHudPill,#mpChatBar,#mpHelpBar')) return;
      orbitActive = false; inYaw = 0; inPitch = 0; app.invalidate();
    });
    if (canvas) {
      canvas.addEventListener('wheel', (e) => {
        if (!orbitActive) return;
        orbitDist = Math.max(3.8, Math.min(14, orbitDist + e.deltaY * 0.005));
      }, { passive: true });
    }

    if (game.cockpit && game.cockpit.update) {
      const origCockpitUpdate = game.cockpit.update.bind(game.cockpit);
      game.cockpit.update = function (...args) {
        if (game.camIndex === 4 && !walking && !app.menu.page && inYaw !== 0) {
          args[4] = inYaw;
        }
        const res = origCockpitUpdate(...args);
        if (game.camIndex === 4 && !walking && !app.menu.page && inPitch !== 0 && args[1]) {
          args[1].rotateX(inPitch);
          args[1].updateMatrixWorld(true);
        }
        return res;
      };
    }

    const origLookUpdate = game.look.update.bind(game.look);
    const origLookPos = game.look.position.bind(game.look);
    game.look.update = function (st, dt, menuOpen, cut) {
      if ((orbitActive || walking) && !menuOpen) {
        game.look.enabled = true;
        game.look.rear = false;
        return true;
      }
      return origLookUpdate(st, dt, menuOpen, cut);
    };
    const walkVec = game.car ? game.car.position.clone() : null;
    game.look.position = function (cam, st, carPos, camIdx) {
      if (walking && !app.menu.page && hooks?.pos && walkVec) {
        hooks.pos(walkD, walkL, 1.65, walkVec);
        cam.position.copy(walkVec);
        cam.lookAt(
          walkVec.x - Math.sin(walkYaw) * 10,
          walkVec.y + walkPitch * 6,
          walkVec.z - Math.cos(walkYaw) * 10
        );
        return;
      }
      if (orbitActive && !app.menu.page) {
        const horiz = orbitDist * Math.cos(orbitPitch);
        cam.position.set(
          carPos.x + horiz * Math.sin(orbitYaw),
          carPos.y + 0.8 + orbitDist * Math.sin(orbitPitch),
          carPos.z + horiz * Math.cos(orbitYaw)
        );
        cam.lookAt(carPos.x, carPos.y + 0.85, carPos.z);
        return;
      }
      return origLookPos(cam, st, carPos, camIdx);
    };

    let latestInjected = [];
    const injectNearby = (st) => {
      const clean = Array.isArray(st.nearby) ? st.nearby.filter((x) => !x.remote) : [];
      if (latestInjected.length) {
        st.nearby = clean.concat(latestInjected).sort((a, b) => Math.abs(a.d - st.d) - Math.abs(b.d - st.d));
      } else {
        st.nearby = clean;
      }
    };
    const origStateUpdateTraffic = state.updateTraffic.bind(state);
    state.updateTraffic = function (t) {
      const res = origStateUpdateTraffic(t);
      injectNearby(state);
      return res;
    };
    const origGameUpdateTraffic = game.updateTraffic.bind(game);
    game.updateTraffic = function (st, ...rest) {
      injectNearby(st);
      return origGameUpdateTraffic(st, ...rest);
    };

    // Main 60 FPS sync loop
    function tick(now) {
      const dt = Math.min(0.09, (now - lastTime) * 0.001);
      lastTime = now;

      // Keep autopilot off without disabling steering/traction assist
      if (state.autopilot) state.autopilot = false;

      if (walking) {
        state.vel = 0;
        const spd = walkKeys.has('ShiftLeft') || walkKeys.has('ShiftRight') ? 8 : 3.5;
        const fwd = (walkKeys.has('KeyW') || walkKeys.has('ArrowUp') ? 1 : 0) - (walkKeys.has('KeyS') || walkKeys.has('ArrowDown') ? 1 : 0);
        const side = (walkKeys.has('KeyD') || walkKeys.has('ArrowRight') ? 1 : 0) - (walkKeys.has('KeyA') || walkKeys.has('ArrowLeft') ? 1 : 0);
        if (fwd || side) {
          const h = hooks?.heading ? hooks.heading(walkD) : 0;
          const rel = walkYaw - h;
          const vx = -Math.sin(rel) * fwd + Math.cos(rel) * side;
          const vz = -Math.cos(rel) * fwd - Math.sin(rel) * side;
          walkD = Math.max(0, Math.min(24000, walkD - vz * spd * dt));
          walkL = Math.max(-300, Math.min(300, walkL + vx * spd * dt));
        }
        if (!carDespawned) {
          localIdle += dt;
          if (localIdle >= 120) {
            carDespawned = true;
            if (game.car) game.car.visible = false;
            toast('Parked car disappeared after 2m idle (Press V to spawn)');
          }
        }
      } else {
        localIdle = 0;
        if (carDespawned) { carDespawned = false; if (game.car) game.car.visible = true; }
      }

      if (roomCode) {
        // Send state at 20 Hz
        sendAcc += dt;
        if (sendAcc >= 0.05) {
          sendAcc = 0;
          send({
            type: 'state',
            state: {
              d: +state.d.toFixed(2),
              l: +state.l.toFixed(3),
              yaw: +(state.yaw || 0).toFixed(4),
              speed: +(state.vel || 0).toFixed(2),
              steer: +(state.steer || 0).toFixed(3),
              brake: state.brake ? 1 : 0,
              lamps: state.lamps ? 1 : 0,
              carId: state.carId,
            },
          });
        }

        // Speed & Drift records
        const kmh = state.kmh || 0;
        if (kmh > myBestSpeed + 4 && kmh > 45) {
          myBestSpeed = kmh;
          if (!records.topSpeed || kmh > records.topSpeed.value) send({ type: 'record', topSpeed: kmh });
        }
        if (Math.abs(state.slip || 0) > 0.16 && Math.abs(state.vel || 0) > 8) {
          driftScore += Math.abs(state.slip) * Math.abs(state.vel) * dt * 12;
        } else if (driftScore > 25) {
          if (driftScore > myBestDrift) {
            myBestDrift = driftScore;
            if (!records.bestDrift || driftScore > records.bestDrift.value) send({ type: 'record', bestDrift: driftScore });
          }
          driftScore = 0;
        }

        // Race check + banner
        if (race) {
          const tNow = Date.now();
          banner.hidden = false;
          if (race.finished) {
            banner.textContent = `FINISHED IN ${(race.finishMs / 1000).toFixed(2)}s!`;
          } else if (tNow < race.startAt) {
            banner.textContent = `RACE STARTS IN ${Math.ceil((race.startAt - tNow) / 1000)}...`;
          } else {
            const rem = Math.max(0, Math.round(race.targetD - state.d));
            banner.textContent = `RACE: ${rem}m TO FINISH · ${((tNow - race.startAt) / 1000).toFixed(1)}s`;
            if (state.d >= race.targetD) {
              race.finished = true;
              send({ type: 'race_finish' });
            }
          }
        } else if (driftScore > 15) {
          banner.hidden = false;
          banner.textContent = `DRIFT SCORE: ${Math.round(driftScore)}`;
        } else {
          banner.hidden = true;
        }

        // Passenger ride sync
        if (ridingId && remotes.has(ridingId)) {
          const f = remotes.get(ridingId);
          state.d = f.cur.d;
          state.l = f.cur.l + 0.4;
          state.vel = f.cur.speed;
        }

        // 2-minute idle despawn for local spawned cars
        const nowMs = Date.now();
        for (const [cid, c] of parkedCars) {
          if (nowMs - c.createdAt >= 120000) {
            parkedCars.delete(cid);
            send({ type: 'despawn_car', carId: cid });
          }
        }

        // Interpolate remote cars and inject into state.nearby
        const k = 1 - Math.exp(-12 * dt);
        const injected = [];
        for (const f of remotes.values()) {
          if (Math.abs(f.target.speed) > 0.3) f.target.d += f.target.speed * dt;
          f.cur.d += (f.target.d - f.cur.d) * k;
          f.cur.l += (f.target.l - f.cur.l) * k;
          f.cur.yaw += (f.target.yaw - f.cur.yaw) * k;
          f.cur.speed += (f.target.speed - f.cur.speed) * k;
          f.cur.steer += (f.target.steer - f.cur.steer) * k;
          f.cur.brake = f.target.brake;
          f.cur.lamps = f.target.lamps;

          const moving = Math.abs(f.cur.speed) > 0.25 || ridingId === f.id;
          f.idleTime = moving ? 0 : f.idleTime + dt;
          if (f.idleTime < 120 && ridingId !== f.id) {
            if (!f.proxy) {
              f.proxy = { remote: true, key: f.id, id: f.carId || 0, active: true, tint: f.color, design: [0, 0, 0], d: 0, l: 0, yaw: 0, speed: 0, sideVel: 0, rot: 0, tyres: 0, delay: 0, life: 100, damage: 0, steer: 0, brake: 0, lamps: 0, sign: 1, time: 0, travel: 0, visualRide: null };
            }
            const p = f.proxy;
            p.id = f.carId || 0;
            p.tint = f.color;
            p.d = f.cur.d;
            p.l = f.cur.l;
            p.yaw = f.cur.yaw;
            p.speed = f.cur.speed;
            p.travel = (p.travel || 0) + p.speed * dt;
            p.steer = f.cur.steer;
            p.brake = f.cur.brake;
            p.lamps = f.cur.lamps;
            p.time = now * 0.001;
            injected.push(p);
          }
        }
        for (const pc of parkedCars.values()) {
          if (!pc.proxy) {
            pc.proxy = { remote: true, key: pc.id, id: pc.carId || 0, active: true, tint: pc.color, design: [0, 0, 0], d: pc.d, l: pc.l, yaw: pc.yaw, speed: 0, sideVel: 0, rot: 0, tyres: 0, delay: 0, life: 100, damage: 0, steer: 0, brake: 0, lamps: 0, sign: 1, time: 0, travel: 0, visualRide: null };
          }
          pc.proxy.time = now * 0.001;
          injected.push(pc.proxy);
        }
        latestInjected = injected;
      }

      requestAnimationFrame(tick);
    }

    connect();
    requestAnimationFrame(tick);
  }

  const waitTimer = setInterval(() => {
    if (window.ready && window.app && window.game && window.state) {
      clearInterval(waitTimer);
      startMultiplayer();
    }
  }, 200);
})();
