// 動作確認: npm test (初回だけ npx playwright install chromium)
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { serve } from './server.mjs';
const s = await serve(8099), b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'], executablePath: process.env.CHROMIUM || undefined });
await mkdir('shots', { recursive: true });
try {
  for (const [w, h] of [[1100, 900], [390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://127.0.0.1:8099/');
    const tiles = p.locator('#strip button'), read = async (t, y) => { await p.fill('#text', t); await p.waitForFunction(v => document.querySelector('#yomi').value === v, y, { timeout: 30000 }) };
    await read('私の名前は山田です', 'わたしのなまえはやまだです');
    await read('誕生日', 'たんじょうび'); assert.equal(await tiles.count(), 6);
    await p.fill('#text', 'ガッツ'); assert.equal(await p.locator('#yomiRow').isVisible(), false); assert.equal(await tiles.count(), 3);
    await tiles.nth(0).click(); assert.equal(await p.innerText('#big'), 'が');
    await p.fill('#text', 'ABC 12 ねこ'); assert.match(await p.innerText('#msg'), /ABC12/); assert.equal(await tiles.count(), 2);
    await p.fill('#text', ''); await p.click('#grid button:nth-child(3)'); assert.equal(await p.inputValue('#text'), 'う');
    // 五十音表は数コマに分けて描き直す。向きを変えるたびに全文字の絵が替わるまで待つ（描く前の canvas は幅300、描いた後は200）
    await p.waitForFunction(() => [...document.querySelectorAll('#grid canvas')].every(c => c.width === 200));
    const front = await p.evaluate(() => [...document.querySelectorAll('#grid canvas')].map(c => c.toDataURL())); assert.equal(front.length, 47);
    for (const v of ['self', 'front']) {
      await p.click(`#view [data-v=${v}]`); assert.equal(await p.getAttribute(`#view [data-v=${v}]`, 'aria-pressed'), 'true');
      await p.waitForFunction(([front, same]) => [...document.querySelectorAll('#grid canvas')].every((c, i) => (c.toDataURL() === front[i]) === same), [front, v === 'front']);
    }
    const all = await p.evaluate(() => [...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんーがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽぁぃぅぇぉっゃゅょゎゔゐゑ'].filter(c => !Hand.sign(c)));
    assert.deepEqual(all, []);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), w); assert.deepEqual(errs, []);
    await p.screenshot({ path: `shots/app-${w}.png`, fullPage: true }); await p.close();
  }
  const p = await b.newPage({ viewport: { width: 1800, height: 1000 } });
  for (const v of ['front', 'self']) { await p.goto('http://127.0.0.1:8099/sheet.html?view=' + v); await p.waitForFunction(() => document.title === 'done'); await p.screenshot({ path: `shots/hands-${v}.png` }) }
  console.log('OK。画像は shots/ にあります');
} finally { await b.close(); s.close() }
