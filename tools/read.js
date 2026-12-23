/* 試作: 手の21個の関節から、動きのない指文字を判定する。
   座標は hand.js と同じ「相手から見た」向き: x=右, y=上, z=相手（カメラ）のほう。
   関節の番号は MediaPipe と同じ: 0 手首, 1-4 親指, 5-8 人差し指, 9-12 中指, 13-16 薬指, 17-20 小指。 */
const Read = (() => {
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l) };

  // 動きで表す文字は対象外。「も」は「む」、「ー」は「ひ」と同じ形
  const CHARS = Object.keys(Hand.POSE).filter(c => !Hand.POSE[c].mv);

  // MediaPipe の worldLandmarks（y は下、z は奥が正）→ この座標。左手は左右を反転して右手にそろえる
  const fromMediaPipe = (lm, left) => lm.map(p => [left ? -p.x : p.x, -p.y, -p.z]);

  // hand.js のモデル → 21個の関節
  function fromModel(ch) {
    const { s } = Hand.state(Hand.sign(ch), 0), w = v => v.clone().applyQuaternion(s.q).toArray();
    return [new THREE.Vector3(0, 0, 0), ...s.t.p, ...s.f.flatMap(f => f.p)].map(w);
  }

  // 関節 → 比べるための数値。指の長さで割り、手の大きさに左右されにくくする
  function features(j) {
    const y = unit(sub(j[9], j[0])), side = sub(j[5], j[17]);
    const z = unit(cross(side, y)), x = cross(y, z); // z=手のひらの向き, x=親指側
    const size = Math.hypot(...sub(j[9], j[0])), local = v => [dot(v, x), dot(v, y), dot(v, z)], len = (a, b) => Math.hypot(...sub(j[a], j[b]));
    const reach = b => local(sub(j[b + 3], j[b]).map(v => v / (len(b, b + 1) + len(b + 1, b + 2) + len(b + 2, b + 3) || 1)));
    return {
      dir: [y, z],
      // 付け根から指先への向きと伸び（まっすぐなら長さ1）。検出では握った指の付け根が浅く出るため、骨ごとの角度より、こちらを主に使う
      reach: [5, 9, 13, 17].map(reach),
      root: [5, 9, 13, 17].map(b => local(unit(sub(j[b + 1], j[b])))),
      thumb: reach(1),
      touch: [8, 12, 16, 20].map(t => Math.min(1, len(4, t) / size)), // 親指の先と各指先の距離
      cross: Math.max(-.5, Math.min(.5, dot(sub(j[8], j[12]), x) / size)) // 人差し指が中指より親指側にあるか（「う」と「ら」）
    };
  }

  const d2 = (a, b) => a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0);
  const W = { dir: 1, reach: 2, root: .25, thumb: 1, touch: .5, cross: 2 };
  function distance(a, b) {
    let s = 0;
    a.dir.forEach((v, i) => s += W.dir * d2(v, b.dir[i]));
    a.reach.forEach((v, i) => s += W.reach * d2(v, b.reach[i]) + W.root * d2(a.root[i], b.root[i]));
    return s + W.thumb * d2(a.thumb, b.thumb) + W.touch * d2(a.touch, b.touch) + W.cross * (a.cross - b.cross) ** 2;
  }

  const base = CHARS.map(ch => ({ ch, f: features(fromModel(ch)) }));
  // 近い順の候補。d は小さいほど似ている
  const rank = j => { const f = features(j); return base.map(b => ({ ch: b.ch, d: distance(f, b.f) })).sort((a, b) => a.d - b.d) };
  // 遠すぎる、または2位と差がないときは決めない
  const LIMIT = 2.2, MARGIN = .12;
  const decide = r => r[0].d < LIMIT && r[1].d - r[0].d > MARGIN ? r[0].ch : null;
  return { CHARS, fromMediaPipe, fromModel, features, distance, rank, decide };
})();
