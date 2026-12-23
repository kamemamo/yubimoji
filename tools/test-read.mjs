// 読み取りの試作の確認: npm run test-read
// 手のモデルの関節に、手首の傾き、指の曲がりの癖、検出の誤差を加え、元の文字に戻るかを数える。
// カメラと検出器は通らない。本物の手での精度は camera.html の「試験」で測る。
// 3Dの手の絵を検出器に見せる方法は、検出器がCGの指を正しく読めないため使わない。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from './server.mjs';
const s = await serve(8097), b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
try {
  const p = await b.newPage(); await p.goto('http://127.0.0.1:8097/camera.html?idle=1');
  await p.waitForFunction(() => typeof Read !== 'undefined', null, { timeout: 5000 });
  for (const [name, tilt, shallow, noise] of [['誤差なし', 0, 0, 0], ['小さい誤差', 8, .15, .03], ['中くらい', 15, .3, .06], ['大きい誤差', 25, .45, .09]]) {
    const r = await p.evaluate(([tilt, shallow, noise]) => {
      let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, g = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());
      const D = Math.PI / 180, N = noise ? 60 : 1, miss = {}; let n = 0, top1 = 0, top3 = 0, said = 0, wrong = 0;
      for (const ch of Read.CHARS) for (let k = 0; k < N; k++) {
        const P = Hand.POSE[ch], keep = P.f; // 握った指の付け根は、検出では浅く出る
        const { s } = Hand.state(Hand.sign(ch), 0), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(g() * tilt * D, g() * tilt * D, g() * tilt * D)).multiply(s.q);
        const pts = [new THREE.Vector3(), ...s.t.p, ...s.f.flatMap((f, i) => {
          if (keep[i][0] < 60) return f.p;
          const a = -keep[i][0] * shallow * rnd() * 2 * D; return f.p.map(v => v.clone().sub(f.p[0]).applyAxisAngle(new THREE.Vector3(1, 0, 0), a).add(f.p[0]));
        })];
        const j = pts.map(v => v.clone().applyQuaternion(q).toArray().map(x => x + g() * noise));
        const c = Read.rank(j), say = Read.decide(c); n++;
        if (c[0].ch === ch) top1++; else { const m = ch + '→' + c[0].ch; miss[m] = (miss[m] || 0) + 1 }
        if (c.slice(0, 3).some(x => x.ch === ch)) top3++; if (say) { said++; if (say !== ch) wrong++ }
      }
      return { top1: top1 / n, top3: top3 / n, said: said / n, wrong: wrong / n, miss: Object.entries(miss).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${k} ${Math.round(100 * v / N)}%`) };
    }, [tilt, shallow, noise]);
    const f = v => (100 * v).toFixed(0) + '%';
    console.log(`${name}: 1位 ${f(r.top1)} 3位まで ${f(r.top3)} 決めた ${f(r.said)} 決めて誤り ${f(r.wrong)}  ${r.miss.join(' ')}`);
    if (!noise) assert.equal(r.top1, 1);
  }
} finally { await b.close(); s.close() }
