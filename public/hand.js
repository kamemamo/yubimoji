/* 指文字の手のモデルと、かなごとの形・向き・動きのデータ。
   座標は「相手から見た」向き: x=相手から見て右, y=上, z=相手のほう。
   手は右手。手だけの座標では、手のひらが +z、指先が +y、親指側が +x。 */
const Hand = (() => {
  const T = THREE, D = Math.PI / 180;
  const V = (x, y, z) => new T.Vector3(x, y, z);

  // ---- 骨格 ----
  const BASE = [V(.31, .95, 0), V(.105, 1, 0), V(-.1, .96, 0), V(-.295, .86, 0)]; // 人差し, 中, 薬, 小
  const LEN = [[.46, .29, .21], [.52, .33, .22], [.48, .31, .22], [.37, .22, .19]];
  const RAD = [[.112, .1, .092, .08], [.115, .104, .095, .082], [.11, .1, .09, .078], [.095, .085, .077, .068]];
  const TB = V(.25, .2, .08), TL = [.4, .34, .25], TR = [.15, .125, .115, .092];

  // ---- 指の形 [付け根の曲げ, 第二関節, 第一関節, 開き] ----
  const up = (s = 0) => [3, 4, 3, s], fist = [82, 100, 55, 0];
  const TH = { // 親指: 3つの骨の向き + 爪の向き
    out: [[.78, .6, .15], [.86, .5, 0], [.9, .42, -.05], [.2, .1, -1]],
    over: [[.3, .45, .85], [-.25, .5, .72], [-1, .12, -.02], [0, .2, 1]],
    tuck: [[.05, .75, .62], [-.6, .7, .3], [-.9, .4, -.1], [0, 0, 1]],
    side: [[.6, .78, .12], [.3, .95, .02], [.12, 1, 0], [.7, 0, -.7]],
    fistside: [[.35, .7, .6], [-.05, .85, .5], [-.45, .85, .1], [.3, .2, 1]]
  };
  const pinch = (fingers, d1 = [.25, .62, .72]) => ({ to: fingers, d1 });

  // 向き: [指先の向き, 手のひらの向き]
  const FRONT = [[0, 1, 0], [0, 0, 1]], BACK = [[0, 1, 0], [0, 0, -1]],
    SIDE = [[1, 0, 0], [0, 0, -1]], DOWN = [[0, -1, 0], [0, 0, -1]],
    TURN = [[0, 1, 0], [-.62, 0, .78]], HOOK = [[0, 1, 0], [.5, 0, .87]];

  const P = (o, thumb, i, m, r, l, d, mv) => ({ o, thumb, f: [i, m, r, l], d, mv });
  const F = fist, U = up;
  const POSE = {
    あ: P(FRONT, TH.out, F, F, F, F, '4本の指を握り、親指だけを横に出す。アルファベットの「a」。'),
    い: P(FRONT, TH.over, F, F, F, U(-4), '小指だけを立てる。アルファベットの「i」。'),
    う: P(FRONT, TH.over, U(-1), U(1), F, F, '人差し指と中指をそろえて立てる。アルファベットの「u」。'),
    え: P(FRONT, TH.tuck, [8, 112, 70, 0], [8, 112, 70, 0], [8, 112, 70, 0], [8, 112, 70, 0], '指を全部折り曲げ、親指もその下に曲げる。アルファベットの「e」。'),
    お: P(TURN, pinch([0, 1]), [60, 52, 32, 0], [64, 54, 34, 0], [68, 54, 34, 0], [68, 54, 34, 0], '指先を親指につけて丸をつくる。アルファベットの「o」。'),
    か: P([[0, 1, 0], [-.35, 0, .94]], [[.4, .7, .6], [-.1, .85, .5], [-.35, .9, .2], [.6, .1, .5]], U(5), [42, 6, 4, 0], F, F, '人差し指を立て、中指を前に出し、親指を中指につける。アルファベットの「k」。'),
    き: P(TURN, pinch([1, 2], [.1, .55, .83]), U(4), [78, 46, 20, 0], [76, 46, 20, 0], U(-6), '親指・中指・薬指の先をつけ、人差し指と小指を立てる。キツネの形。'),
    く: P(SIDE, TH.out, U(), U(), U(), U(), '4本の指をそろえて横に向け、親指を立てる。手話の数字「9」。'),
    け: P(FRONT, TH.tuck, U(), U(), U(), U(), '4本の指をそろえて立て、親指を手のひらに折る。敬礼の手とも言われる。'),
    こ: P([[0, 1, 0], [.93, 0, .36]], TH.side, [86, 4, 3, 0], [88, 4, 3, 0], [88, 4, 3, 0], [86, 4, 3, 0], '4本の指をそろえて直角に曲げる。カタカナ「コ」の上の部分。'),
    さ: P(FRONT, TH.over, F, F, F, F, '全部の指を握り、親指を前に重ねる。アルファベットの「s」。'),
    し: P(SIDE, TH.out, U(9), U(-7), F, F, '親指を立て、人差し指と中指を開いて横に向ける。手話の数字「7」。'),
    す: P(DOWN, TH.out, U(9), U(-7), F, F, '「し」の形を下に向ける。自分から見てカタカナの「ス」。'),
    せ: P(FRONT, TH.over, F, U(), F, F, '中指だけを立てる。いちばん背が高い指の「せ」。'),
    そ: P([[-.5, -.38, .78], [.55, -.8, 0]], TH.fistside, U(), F, F, F, '人差し指で斜め前を指す。「それ」のしぐさ。'),
    た: P([[-.8, .6, 0], [0, 0, 1]], TH.out, F, F, F, F, '4本の指を握り、親指を上に立てる。アルファベットの「t」がもと。'),
    ち: P(TURN, pinch([0, 1]), [60, 52, 32, 0], [64, 54, 34, 0], [68, 54, 34, 0], U(-6), '小指を立て、残りの4本の指先をつける。手話の数字「千」。'),
    つ: P(TURN, pinch([0, 1]), [60, 52, 32, 0], [64, 54, 34, 0], U(0), U(-8), '薬指と小指を立て、残りの3本の指先をつける。カタカナの「ツ」。'),
    て: P(FRONT, TH.side, U(1), U(), U(), U(-1), '手を開き、手のひらを相手に向ける。「手」そのもの。'),
    と: P(BACK, TH.tuck, U(-1), U(1), F, F, '人差し指と中指をそろえて立て、手の甲を相手に向ける。'),
    な: P(DOWN, TH.tuck, U(5), U(-5), F, F, '人差し指と中指を下に向ける。アルファベットの「n」。'),
    に: P(SIDE, TH.tuck, U(6), U(-6), F, F, '人差し指と中指を横に向ける。カタカナの「ニ」。'),
    ぬ: P(HOOK, TH.over, [8, 78, 48, 0], F, F, F, '人差し指をかぎの形に曲げる。「盗む」のしぐさ。'),
    ね: P(DOWN, TH.out, U(11), U(2), U(-8), U(-18), '5本の指を開いて下に向ける。木の根の形。'),
    の: P([[-.35, .62, .7], [.2, -.7, .68]], TH.over, U(), F, F, F, '人差し指で、空中にカタカナの「ノ」を書く。', 'no'),
    は: P([[-.72, -.22, .66], [.6, -.55, .47]], TH.over, U(4), U(-4), F, F, '人差し指と中指をそろえ、相手のほうへ向ける。はさみの刃の「は」。'),
    ひ: P(FRONT, TH.over, U(), F, F, F, '人差し指だけを立てる。数字の「1（ひとつ）」。'),
    ふ: P(DOWN, TH.out, U(), F, F, F, '親指を横に出し、人差し指を下に向ける。カタカナの「フ」。'),
    へ: P(DOWN, [[.75, .65, .1], [.7, .7, 0], [.66, .75, 0], [.2, -.1, -1]], F, F, F, U(-24), '親指と小指を開いて下に向ける。カタカナの「ヘ」。'),
    ほ: P(BACK, TH.side, [10, 8, 5, 0], [10, 8, 5, 0], [10, 8, 5, 0], [10, 8, 5, 0], '手を開き、手の甲を相手に向ける。船の「帆」。'),
    ま: P(DOWN, TH.tuck, U(9), U(0), U(-9), F, '人差し指・中指・薬指を下に向ける。アルファベットの「m」。'),
    み: P(SIDE, TH.tuck, U(6), U(0), U(-6), F, '人差し指・中指・薬指を横に向ける。漢数字の「三」。'),
    む: P(SIDE, TH.out, U(), F, F, F, '親指を立て、人差し指を横に向ける。手話の数字「6」。'),
    め: P([[0, 1, 0], [-.4, 0, .92]], pinch([0]), [58, 54, 34, 4], U(2), U(-3), U(-9), '親指と人差し指で丸をつくる。「目」の形。'),
    も: P(SIDE, TH.out, U(), F, F, F, '親指と人差し指を開き、下げながら指先を閉じる。手話の「同じ」。', 'mo'),
    や: P(FRONT, TH.out, F, F, F, U(-10), '親指と小指を立てる。アルファベットの「y」。'),
    ゆ: P(BACK, TH.tuck, U(9), U(0), U(-9), F, '3本の指を開いて立て、手の甲を相手に向ける。温泉マークの湯気。'),
    よ: P(SIDE, TH.tuck, U(5), U(1), U(-3), U(-8), '4本の指を横に向ける。手話の数字「4」。'),
    ら: P(FRONT, TH.over, [2, 6, 4, -10], [14, 5, 4, 9], F, F, '人差し指と中指をからめて立てる。アルファベットの「r」。'),
    り: P([[-.25, .7, .66], [.1, -.66, .74]], TH.tuck, U(5), U(-5), F, F, '人差し指と中指で、空中にカタカナの「リ」を書く。', 'ri'),
    る: P(FRONT, TH.out, U(8), U(-7), F, F, '親指・人差し指・中指を開いて立てる。カタカナの「ル」。'),
    れ: P(FRONT, TH.out, U(), F, F, F, '親指と人差し指でL字をつくる。自分から見てカタカナの「レ」。'),
    ろ: P(HOOK, TH.over, [8, 78, 48, 0], [8, 78, 48, 0], F, F, '人差し指と中指をそろえて、かぎの形に曲げる。カタカナの「ロ」。'),
    わ: P(FRONT, TH.tuck, U(10), U(0), U(-10), F, '3本の指を開いて立て、手のひらを相手に向ける。アルファベットの「w」。'),
    ん: P([[-.35, .62, .7], [.2, -.7, .68]], TH.over, U(), F, F, F, '人差し指で、空中にカタカナの「ン」を書く。', 'n'),
    ー: P(FRONT, TH.over, U(), F, F, F, '人差し指を立てて、上から下へまっすぐ動かす。', 'bar')
  };

  // ---- 動き (相手から見た座標) ----
  const curve = pts => new T.CatmullRomCurve3(pts.map(p => V(...p)));
  const PATH = {
    no: curve([[-.4, .5, 0], [-.18, .1, 0], [.2, -.25, 0], [.6, -.45, 0]]),
    ri: curve([[-.25, .5, 0], [-.22, .1, 0], [0, -.28, 0], [.45, -.48, 0]]),
    n: curve([[.45, .45, 0], [.3, .34, 0], [.16, .24, 0], [.5, -.32, 0], [.05, -.36, 0], [-.35, -.1, 0], [-.6, .28, 0]]),
    bar: curve([[0, .4, 0], [0, 0, 0], [0, -.45, 0]]),
    mo: curve([[0, .22, 0], [.05, 0, 0], [.1, -.28, 0]]),
    daku: curve([[.3, 0, 0], [0, 0, 0], [-.45, 0, 0]]),
    han: curve([[0, -.25, 0], [0, 0, 0], [0, .35, 0]]),
    pull: curve([[0, 0, .45], [0, 0, 0], [0, 0, -.75]])
  };
  const NOTE = {
    daku: base => `「${base}」の形のまま、外側（右手なら自分の右）へ動かす。`,
    han: base => `「${base}」の形のまま、上へ動かす。`,
    pull: base => `「${base}」の形のまま、自分のほうへ引く。`
  };

  const DAKU = {}, S = 'かきくけこさしすせそたちつてとはひふへほ', G = 'がぎぐげござじずぜぞだぢづでどばびぶべぼ';
  [...G].forEach((g, i) => DAKU[g] = [S[i], 'daku']);
  DAKU['ゔ'] = ['う', 'daku'];
  [...'ぱぴぷぺぽ'].forEach((g, i) => DAKU[g] = ['はひふへほ'[i], 'han']);
  [...'ぁぃぅぇぉゃゅょっゎをゐゑ'].forEach((g, i) => DAKU[g] = ['あいうえおやゆよつわおいえ'[i], 'pull']);

  function sign(ch) { // 1文字 → {base, move, note}
    if (POSE[ch]) return { ch, base: ch, mv: POSE[ch].mv, note: POSE[ch].d };
    if (DAKU[ch]) { const [b, m] = DAKU[ch]; return { ch, base: b, mv: m, own: POSE[b].mv, note: NOTE[m](b) + ' ' + '「' + b + '」：' + POSE[b].d } }
    return null;
  }

  // ---- 関節の計算 ----
  const quatOf = ([f, n]) => {
    const y = V(...f).normalize(), z = V(...n); z.addScaledVector(y, -z.dot(y)).normalize();
    const x = y.clone().cross(z);
    return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
  };
  function fingerJoints(i, [a, b, c, s]) {
    const p = [BASE[i].clone()], out = V(Math.sin(s * D), Math.cos(s * D), 0), z = V(0, 0, 1);
    let ang = 0; const n = [];
    [a, b, c].forEach((d, k) => {
      ang += d * D;
      const dir = out.clone().multiplyScalar(Math.cos(ang)).addScaledVector(z, Math.sin(ang));
      n.push(out.clone().multiplyScalar(Math.sin(ang)).addScaledVector(z, -Math.cos(ang))); // 甲の側
      p.push(p[k].clone().addScaledVector(dir, LEN[i][k]));
    });
    return { p, nail: n[2] };
  }
  function thumbJoints(th, fingers) {
    const p = [TB.clone()];
    if (!th.to) {
      for (let k = 0; k < 3; k++) p.push(p[k].clone().addScaledVector(V(...th[k]).normalize(), TL[k]));
      return { p, nail: V(...th[3]) };
    }
    const t = V(0, 0, 0); th.to.forEach(i => t.add(fingers[i].p[3])); t.divideScalar(th.to.length);
    p.push(TB.clone().addScaledVector(V(...th.d1).normalize(), TL[0]));
    t.add(V(.03, -.13, -.05));
    const a = TL[1], b = TL[2], v = t.clone().sub(p[1]), L = Math.min(v.length(), a + b - .002); v.normalize();
    const c = (a * a + L * L - b * b) / (2 * a * L), pole = V(.7, -.3, .75);
    pole.addScaledVector(v, -pole.dot(v)).normalize();
    p.push(p[1].clone().addScaledVector(v, a * c).addScaledVector(pole, a * Math.sqrt(Math.max(0, 1 - c * c))));
    p.push(p[1].clone().addScaledVector(v, L));
    return { p, nail: V(.5, -.75, .4) };
  }
  function solve(pose) {
    const f = pose.f.map((a, i) => fingerJoints(i, a));
    return { f, t: thumbJoints(pose.thumb, f), q: quatOf(pose.o) };
  }
  const cache = {};
  const solved = k => cache[k] || (cache[k] = k === 'も閉' ?
    solve({ ...POSE['も'], thumb: pinch([0], [.6, .6, .5]), f: [[58, 54, 34, 4], F, F, F] }) : solve(POSE[k]));
  const mixV = (a, b, t) => a.clone().lerp(b, t);
  const mix = (A, B, t) => t <= 0 ? A : t >= 1 ? B : {
    f: A.f.map((x, i) => ({ p: x.p.map((v, k) => mixV(v, B.f[i].p[k], t)), nail: mixV(x.nail, B.f[i].nail, t) })),
    t: { p: A.t.p.map((v, k) => mixV(v, B.t.p[k], t)), nail: mixV(A.t.nail, B.t.nail, t) },
    q: A.q.clone().slerp(B.q, t)
  };
  // 手の中心(向きを変えても画面の中央に置くため)
  const centre = s => {
    let lo = V(9, 9, 9), hi = V(-9, -9, -9);
    [V(0, -.12, 0), V(.3, .4, 0), V(-.32, .4, 0), ...s.f.flatMap(x => x.p), ...s.t.p].forEach(v => { const w = v.clone().applyQuaternion(s.q); lo.min(w); hi.max(w) });
    return lo.add(hi).multiplyScalar(.5);
  };

  // ---- 形づくり ----
  const OUT = .021;
  const VS = 'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const toon = (c, s) => new T.ShaderMaterial({
    uniforms: { c: { value: new T.Color(c) }, s: { value: new T.Color(s) } }, vertexShader: VS,
    fragmentShader: 'varying vec3 n;uniform vec3 c,s;void main(){float d=dot(normalize(n),normalize(vec3(-.45,.65,.75)));gl_FragColor=vec4(mix(s,c,smoothstep(.02,.16,d)),1.);}'
  });
  function capsule(r0, r1, len, e = 0) {
    const pts = [], N = 10; r0 += e; r1 += e;
    const k = Math.asin(Math.max(-1, Math.min(1, (r0 - r1) / len)));
    for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 + (Math.PI / 2 + k) * i / N; pts.push(new T.Vector2(Math.max(1e-4, r0 * Math.cos(a)), r0 * Math.sin(a))) }
    for (let i = 0; i <= N; i++) { const a = k + (Math.PI / 2 - k) * i / N; pts.push(new T.Vector2(Math.max(1e-4, r1 * Math.cos(a)), len + r1 * Math.sin(a))) }
    return new T.LatheGeometry(pts, 24);
  }
  function loft(e) { // 手のひらから手首、腕の先まで [y, 中心x, 半幅, 半厚, 中心z]
    const R = [[-.78, 0, .001, .001, 0], [-.78, 0, .235, .17, 0], [-.45, 0, .225, .165, 0], [-.12, 0, .235, .165, 0], [.05, .01, .29, .175, .01], [.25, .01, .355, .185, .02], [.5, .01, .39, .18, .01], [.75, .01, .405, .16, 0], [.9, .015, .39, .135, 0], [.99, .02, .33, .1, 0], [1.04, .03, .2, .05, 0], [1.05, .03, .001, .001, 0]];
    const M = 40, pos = [], idx = [];
    R.forEach(([y, cx, a, b, cz], j) => {
      const s = a < .01 ? 0 : e, yy = y + (j < 2 ? -e : j > 9 ? e : 0), skew = y > .7 ? .16 * (y - .7) / .3 : 0;
      for (let i = 0; i < M; i++) {
        const t = i / M * 2 * Math.PI, c = Math.cos(t), q = Math.sin(t), g = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);
        const x = cx + (a + s) * g(c, .8);
        pos.push(x, yy + skew * Math.min(0, x), cz + (b + s) * g(q, .8));
      }
    });
    for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < M; i++) {
      const a = j * M + i, b = j * M + (i + 1) % M, c = a + M, d = b + M; idx.push(a, c, b, b, c, d);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }

  const Y = V(0, 1, 0);
  class Model {
    constructor() {
      this.root = new T.Group(); this.hand = new T.Group(); this.root.add(this.hand);
      this.skin = toon('#ffdcc2', '#f3b48f'); this.nail = toon('#fff3ea', '#ffe0d0');
      this.line = new T.MeshBasicMaterial({ color: '#1b1546', side: T.BackSide });
      const add = (g, h) => { const o = new T.Group(); o.add(new T.Mesh(g, this.skin), new T.Mesh(h, this.line)); this.hand.add(o); return o };
      add(loft(0), loft(OUT));
      this.seg = LEN.map((L, i) => L.map((l, k) => add(capsule(RAD[i][k], RAD[i][k + 1], l), capsule(RAD[i][k], RAD[i][k + 1], l, OUT))));
      this.tseg = TL.map((l, k) => add(capsule(TR[k], TR[k + 1], l), capsule(TR[k], TR[k + 1], l, OUT)));
      const ng = new T.SphereGeometry(1, 20, 14);
      this.nails = [0, 1, 2, 3, 4].map(() => { const o = new T.Group(), a = new T.Mesh(ng, this.nail), b = new T.Mesh(ng, this.line); b.scale.set(1.16, 1.12, 1.25); o.add(a, b); this.hand.add(o); return o });
      this.arrow = new T.Group(); this.root.add(this.arrow);
      this.amat = new T.MeshBasicMaterial({ color: '#ffe14a' });
    }
    set(s, off) {
      const bone = (o, a, b) => { o.position.copy(a); o.quaternion.setFromUnitVectors(Y, b.clone().sub(a).normalize()) };
      const nail = (o, a, b, n, r, l) => {
        const d = b.clone().sub(a).normalize(), z = n.clone(); z.addScaledVector(d, -z.dot(d)).normalize();
        o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(d.clone().cross(z), d, z));
        o.position.copy(b).addScaledVector(d, -.012).addScaledVector(z, r * .74); o.scale.set(r * .66, l, r * .36);
      };
      s.f.forEach((f, i) => { for (let k = 0; k < 3; k++) bone(this.seg[i][k], f.p[k], f.p[k + 1]); nail(this.nails[i], f.p[2], f.p[3], f.nail, RAD[i][3], .085) });
      for (let k = 0; k < 3; k++) bone(this.tseg[k], s.t.p[k], s.t.p[k + 1]);
      nail(this.nails[4], s.t.p[2], s.t.p[3], s.t.nail, TR[3], .1);
      this.hand.quaternion.copy(s.q);
      this.hand.position.copy(centre(s)).negate().add(off || V(0, 0, 0));
    }
    // 動きの矢印。空書きは指先の通り道、それ以外は手のそばに置く
    setArrow(sg) {
      this.arrow.children.slice().forEach(c => { c.geometry.dispose(); this.arrow.remove(c) });
      if (!sg || !sg.mv) return;
      const c = PATH[sg.mv], s = solved(sg.base), m = centre(s), at = V(0, 0, 0);
      const w = v => v.clone().applyQuaternion(s.q).sub(m);
      let lo = V(9, 9, 9), hi = V(-9, -9, -9);
      s.f.flatMap(f => f.p).concat(s.t.p, [V(.35, .3, 0), V(-.35, .3, 0)]).forEach(v => { const q = w(v); lo.min(q); hi.max(q) });
      if ('no ri n'.split(' ').includes(sg.mv)) at.copy(w(s.f[0].p[3])).add(V(0, .06, .12));
      else if (sg.mv === 'daku') at.set(0, hi.y + .3, 0);
      else if (sg.mv === 'pull') at.set(hi.x + .32, 0, 0);
      else if (sg.mv === 'mo') at.set(.6, -.62, .2);
      else if (sg.mv === 'han') at.set(lo.x - .3, 0, .1);
      else at.set(hi.x + .32, 0, .1);
      const P = c.getPoints(60).map(p => p.add(at)), end = P[60], dir = end.clone().sub(P[54]).normalize();
      const tube = new T.TubeGeometry(new T.CatmullRomCurve3(P.slice(0, 57)), 60, .032, 10), cone = new T.ConeGeometry(.1, .2, 20);
      const a = new T.Mesh(tube, this.amat), b = new T.Mesh(cone, this.amat);
      b.quaternion.setFromUnitVectors(Y, dir); b.position.copy(end); this.arrow.add(a, b);
    }
  }

  // 動きの t(0..1) での手の状態
  function state(sg, t) {
    const off = sg.mv ? PATH[sg.mv].getPoint(t) : V(0, 0, 0);
    const s = sg.base === 'も' ? mix(solved('も'), solved('も閉'), Math.min(1, t * 1.25)) : solved(sg.base);
    return { s, off };
  }
  return { Model, sign, state, mix, POSE };
})();
