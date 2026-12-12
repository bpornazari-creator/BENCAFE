import { createServer } from 'node:http';
import { randomBytes, randomInt } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const rooms = new Map();
const lifetime = 60 * 60 * 1000;
const page = await readFile(new URL('./room.html', import.meta.url));
const artwork = await readFile(new URL('../src/art/royal-home.jpg', import.meta.url));

function send(response, status, value) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(value));
}

function snapshot(room, token) {
  return {
    code: room.code,
    players: room.players.map(player => player.name),
    seat: room.players.findIndex(player => player.token === token),
    turn: room.drawn % 2,
    remaining: 6 - room.drawn,
    winner: room.winner,
    revision: room.revision,
  };
}

async function body(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 1024) return null;
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString());
  } catch {
    return null;
  }
}

function handleAction(response, input, room, action, token) {
  const seat = room.players.findIndex(player => player.token === token);
  if (seat < 0) return send(response, 403, {});
  if (input.revision !== room.revision) return send(response, 409, {});
  if (action === 'draw' && room.players.length === 2 && room.winner === null && room.drawn % 2 === seat) {
    room.drawn += 1;
    if (room.drawn === room.losingCard) room.winner = 1 - seat;
  } else if (action === 'restart' && seat === 0 && room.winner !== null) {
    room.drawn = 0;
    room.losingCard = randomInt(1, 7);
    room.winner = null;
  } else {
    return send(response, 409, {});
  }
  room.revision += 1;
  room.updated = Date.now();
  send(response, 200, snapshot(room, token));
}

const server = createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  if (request.method === 'GET' && (path === '/' || path === '/palace.jpg')) {
    response.writeHead(200, { 'Content-Type': path === '/' ? 'text/html; charset=utf-8' : 'image/jpeg' });
    return response.end(path === '/' ? page : artwork);
  }

  const match = /^\/api\/rooms(?:\/([A-F0-9]{8})(?:\/(join|draw|restart))?)?$/.exec(path);
  if (!match) return send(response, 404, {});
  const [, code, action] = match;
  const token = request.headers.authorization?.replace(/^Bearer /, '');
  if (request.method === 'POST' && (!code || action)) {
    const input = await body(request);
    if (!input || typeof input !== 'object') return send(response, 400, {});
    for (const [id, room] of rooms) {
      if (Date.now() - room.updated >= lifetime) rooms.delete(id);
    }
    const room = rooms.get(code);
    if (action === 'draw' || action === 'restart') {
      return room ? handleAction(response, input, room, action, token) : send(response, 404, {});
    }
    const name = typeof input.name === 'string' ? input.name.trim() : '';
    if (!name || name.length > 32) return send(response, 400, {});
    if (action === 'join' && !room) return send(response, 404, {});
    if (room?.players.length === 2) return send(response, 409, {});
    if (!room && rooms.size >= 1000) return send(response, 503, {});
    let id = code;
    while (!id || (!room && rooms.has(id))) id = randomBytes(4).toString('hex').toUpperCase();
    const target = room ?? { code: id, players: [], revision: 0, drawn: 0, winner: null, losingCard: randomInt(1, 7) };
    const playerToken = randomBytes(24).toString('hex');
    target.players.push({ name, token: playerToken });
    target.revision += 1;
    target.updated = Date.now();
    rooms.set(id, target);
    return send(response, 200, { ...snapshot(target, playerToken), token: playerToken });
  }
  if (request.method === 'GET' && code && !action) {
    const room = rooms.get(code);
    if (!room || Date.now() - room.updated >= lifetime) return send(response, 404, {});
    if (!room.players.some(player => player.token === token)) return send(response, 403, {});
    return send(response, 200, snapshot(room, token));
  }
  return send(response, 405, {});
});
server.requestTimeout = 10_000;
server.listen(Number(process.env.PORT ?? 8787), process.env.BENCAFE_BIND ?? '127.0.0.1');
