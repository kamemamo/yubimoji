// 確認用の小さなサーバー: npm start
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, normalize, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const type = { '.html': 'text/html', '.js': 'text/javascript', '.csv': 'text/csv', '.txt': 'text/plain', '.mjs': 'text/javascript', '.wasm': 'application/wasm' };
// public/ の外から出す確認用のファイル
const TOOLS = ['/sheet.html', '/camera.html', '/read.js', '/hand_landmarker.task'], MP = '/mediapipe/';
const fileOf = p => TOOLS.includes(p) ? join(root, 'tools', p) : p.startsWith(MP) ? join(root, 'node_modules/@mediapipe/tasks-vision', p.slice(MP.length)) : join(root, 'public', p);
export const serve = port => new Promise(ok => {
  const s = createServer(async (q, r) => {
    let p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (p === '/') p = '/index.html';
    try { const b = await readFile(fileOf(p)); r.writeHead(200, { 'content-type': (type[extname(p)] || 'application/octet-stream') + '; charset=utf-8' }); r.end(b) }
    catch { r.writeHead(404); r.end() }
  }).listen(port, '127.0.0.1', () => ok(s));
});
if (process.argv[1] === fileURLToPath(import.meta.url)) { await serve(8080); console.log('アプリ http://127.0.0.1:8080/\n形の一覧 http://127.0.0.1:8080/sheet.html') }
