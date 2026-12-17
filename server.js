const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { WebSocketServer } = require('ws');

const PORT = Number(process.env.PORT) || 8000;
const ROOT = __dirname;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.bin': 'application/octet-stream',
  '.car': 'application/octet-stream',
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let relPath = decodeURIComponent(urlPath === '/' ? '/index.html' : urlPath);
  const filePath = path.normalize(path.join(ROOT, relPath));

  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const isAsset = relPath.startsWith('/models/') || relPath.startsWith('/surface/') || relPath.startsWith('/plates/') || relPath.startsWith('/sound/');
    const noCache = ext === '.html' || relPath === '/multiplayer.js' || relPath.startsWith('/assets/');
    const commonHeaders = {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Accept-Ranges': 'bytes',
      'Cache-Control': noCache ? 'no-cache' : isAsset ? 'public, max-age=86400' : 'public, max-age=3600',
    };
    const canGzip = /\bgzip\b/i.test(req.headers['accept-encoding'] || '') &&
      ['.html', '.js', '.mjs', '.css', '.svg', '.json'].includes(ext);
    if (canGzip) {
      res.writeHead(200, { ...commonHeaders, 'Content-Encoding': 'gzip', 'Vary': 'Accept-Encoding' });
      fs.createReadStream(filePath).pipe(zlib.createGzip({ level: 6 })).pipe(res);
      return;
    }
    res.writeHead(200, { ...commonHeaders, 'Content-Length': stat.size });
    fs.createReadStream(filePath).pipe(res);
  });
});

const rooms = new Map();
let nextId = 1;

function send(ws, msg) {
  if (ws.readyState === 1) ws.send(JSON.stringify(msg));
}

function broadcast(room, msg, exceptId = null) {
  const payload = JSON.stringify(msg);
  for (const [id, client] of room.players) {
    if (id !== exceptId && client.ws.readyState === 1) client.ws.send(payload);
  }
}

function removeFromRoom(client) {
  if (!client.room) return;
  const room = rooms.get(client.room);
  client.room = null;
  if (!room) return;
  room.players.delete(client.id);
  if (room.players.size === 0) {
    rooms.delete(room.code);
    return;
  }
  broadcast(room, { type: 'player_leave', id: client.id });
}

const wss = new WebSocketServer({ server, perMessageDeflate: false });

wss.on('connection', (ws) => {
  const client = {
    id: 'p' + (nextId++),
    ws,
    room: null,
    name: 'Driver',
    color: '#c9342b',
    plate: 'TANU',
    neon: '',
    carId: 0,
    state: null,
  };

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }
    if (!msg || typeof msg.type !== 'string') return;

    if (msg.type === 'join') {
      const code = String(msg.code || 'PUBLIC').trim().toUpperCase() || 'PUBLIC';
      let room = rooms.get(code);
      if (!room) {
        room = {
          code,
          weather: 0,
          players: new Map(),
          parkedCars: new Map(),
          records: { topSpeed: null, bestDrift: null },
          race: null,
        };
        rooms.set(code, room);
      }
      removeFromRoom(client);
      client.name = String(msg.name || 'Driver').slice(0, 18) || 'Driver';
      client.color = String(msg.color || '#c9342b').slice(0, 16);
      client.plate = String(msg.plate || 'TANU').slice(0, 8) || 'TANU';
      client.neon = String(msg.neon || '').slice(0, 16);
      client.carId = Number(msg.carId) || 0;

      const existing = [];
      for (const [id, p] of room.players) {
        existing.push({ id, name: p.name, color: p.color, plate: p.plate, neon: p.neon, carId: p.carId, state: p.state });
      }
      room.players.set(client.id, client);
      client.room = code;
      console.log(`[STRADA ${code}] ${client.name} (${client.id}) joined | Total: ${room.players.size}`);

      send(ws, {
        type: 'joined',
        code,
        id: client.id,
        weather: room.weather,
        players: existing,
        parkedCars: [...room.parkedCars.values()],
        records: room.records,
      });
      broadcast(room, {
        type: 'player_join',
        player: { id: client.id, name: client.name, color: client.color, plate: client.plate, neon: client.neon, carId: client.carId, state: null },
      }, client.id);
    } else if (msg.type === 'state') {
      const room = client.room && rooms.get(client.room);
      if (!room) return;
      client.state = msg.state;
      broadcast(room, { type: 'state', id: client.id, state: msg.state }, client.id);
    } else if (msg.type === 'profile') {
      if (typeof msg.name === 'string') client.name = msg.name.slice(0, 18) || 'Driver';
      if (typeof msg.color === 'string') client.color = msg.color.slice(0, 16);
      if (typeof msg.plate === 'string') client.plate = msg.plate.slice(0, 8) || 'TANU';
      if (typeof msg.neon === 'string') client.neon = msg.neon.slice(0, 16);
      if (Number.isFinite(msg.carId)) client.carId = msg.carId;
      const room = client.room && rooms.get(client.room);
      if (room) {
        broadcast(room, { type: 'profile', id: client.id, name: client.name, color: client.color, plate: client.plate, neon: client.neon, carId: client.carId }, client.id);
      }
    } else if (msg.type === 'weather') {
      const room = client.room && rooms.get(client.room);
      if (!room) return;
      room.weather = msg.weather;
      broadcast(room, { type: 'weather', weather: msg.weather, by: client.name }, client.id);
    } else if (msg.type === 'chat') {
      const room = client.room && rooms.get(client.room);
      if (!room) return;
      const text = String(msg.text || '').trim().slice(0, 140);
      if (text) broadcast(room, { type: 'chat', id: client.id, name: client.name, text });
    } else if (msg.type === 'horn') {
      const room = client.room && rooms.get(client.room);
      if (room) broadcast(room, { type: 'horn', id: client.id }, client.id);
    } else if (msg.type === 'spawn_car' && msg.car) {
      const room = client.room && rooms.get(client.room);
      if (!room) return;
      const car = {
        id: String(msg.car.id || '').slice(0, 32),
        carId: Number(msg.car.carId) || 0,
        d: Number(msg.car.d) || 0,
        l: Number(msg.car.l) || 1.38,
        yaw: Number(msg.car.yaw) || 0,
        color: String(msg.car.color || '#c9342b').slice(0, 16),
        lastUsed: Date.now(),
      };
      if (!car.id) return;
      room.parkedCars.set(car.id, car);
      broadcast(room, { type: 'spawn_car', car }, client.id);
    } else if (msg.type === 'despawn_car' && msg.carId) {
      const room = client.room && rooms.get(client.room);
      if (room && room.parkedCars.delete(String(msg.carId))) {
        broadcast(room, { type: 'despawn_car', carId: String(msg.carId) }, client.id);
      }
    } else if (msg.type === 'record') {
      const room = client.room && rooms.get(client.room);
      if (!room) return;
      let updated = false;
      if (Number.isFinite(msg.topSpeed) && (!room.records.topSpeed || msg.topSpeed > room.records.topSpeed.value)) {
        room.records.topSpeed = { name: client.name, value: Math.round(msg.topSpeed) };
        updated = true;
      }
      if (Number.isFinite(msg.bestDrift) && (!room.records.bestDrift || msg.bestDrift > room.records.bestDrift.value)) {
        room.records.bestDrift = { name: client.name, value: Math.round(msg.bestDrift) };
        updated = true;
      }
      if (updated) broadcast(room, { type: 'records', records: room.records });
    } else if (msg.type === 'race_start') {
      const room = client.room && rooms.get(client.room);
      if (!room) return;
      const targetD = Number(msg.targetD) || 5000;
      room.race = { targetD, startAt: Date.now() + 3400, finishers: [] };
      broadcast(room, { type: 'race_start', targetD, startAt: room.race.startAt, starter: client.name });
    } else if (msg.type === 'race_finish') {
      const room = client.room && rooms.get(client.room);
      if (!room || !room.race || room.race.finishers.includes(client.id)) return;
      room.race.finishers.push(client.id);
      const place = room.race.finishers.length;
      const timeMs = Math.max(0, Date.now() - room.race.startAt);
      broadcast(room, { type: 'race_finish', id: client.id, name: client.name, place, timeMs });
    }
  });

  ws.on('close', () => removeFromRoom(client));
});

// Keepalive ping + 2-minute idle parked car cleanup
setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.readyState === 1) ws.ping();
  }
  const now = Date.now();
  for (const room of rooms.values()) {
    for (const [carId, car] of room.parkedCars) {
      if (now - car.lastUsed >= 120000) {
        room.parkedCars.delete(carId);
        broadcast(room, { type: 'despawn_car', carId });
      }
    }
  }
}, 10000);

// Auto-rotate weather every 5 minutes (4 weather presets in Strada)
setInterval(() => {
  for (const room of rooms.values()) {
    room.weather = (room.weather + 1) % 4;
    broadcast(room, { type: 'weather', weather: room.weather, by: 'Auto Weather' });
  }
}, 5 * 60 * 1000);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Strada Online Server running at http://localhost:${PORT}`);
});
