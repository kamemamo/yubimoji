"""漢字→よみ辞書 public/words.csv を作る。
元データ: node_modules/mecab-ipadic-seed (IPADIC)。手直しする読み: data/readings.csv
使い方: npm install && npm run dict
"""
import csv, glob, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'node_modules/mecab-ipadic-seed/lib/dict/*.csv')
OUT = os.path.join(ROOT, 'public/words.csv')
KANJI = re.compile('[\u3400-\u9fff々〆ヶ]')
KANA = re.compile('^[\u3041-\u3096ー]+$')
MAX = 9  # 1語の最大文字数。index.html の yomi() と同じにする


def hira(s):
    return ''.join(chr(ord(c) - 0x60) if 'ァ' <= c <= 'ヶ' else c for c in s)


def convert(text, words):
    """index.html の yomi() と同じ計算。変えるときは両方を直す。"""
    n = len(text)
    best = [(0, '')] + [None] * n
    for i in range(n):
        c0, y0 = best[i]
        cand = [(i + 1, 40000 if KANJI.match(text[i]) else 2500, text[i])]
        for j in range(i + 1, min(n, i + MAX) + 1):
            w = words.get(text[i:j])
            if w:
                cand.append((j, max(0, w[0] + 2000) + 4000, w[1]))
        for j, c, y in cand:
            if best[j] is None or c0 + c < best[j][0]:
                best[j] = (c0 + c, y0 + y)
    return best[n][1]


def main():
    files = sorted(glob.glob(SRC))
    if not files:
        raise SystemExit('IPADICがありません。先に npm install を実行してください。')
    full = {}
    for f in files:
        raw = open(f, 'rb').read()
        try:
            text = raw.decode('utf8')
        except UnicodeDecodeError:
            text = raw.decode('euc_jp', 'replace')
        for r in csv.reader(text.splitlines()):
            if len(r) < 12:
                continue
            w, cost, pos, y = r[0], int(r[3]), r[4:8], hira(r[11])
            if not KANJI.search(w) or not KANA.match(y) or len(w) > MAX:
                continue
            if pos[1] == '固有名詞' and pos[2] == '組織':
                cost += 1500
            if pos[2] == '人名':
                cost += 400
            if w not in full or cost < full[w][0]:
                full[w] = (cost, y)
    with open(os.path.join(ROOT, 'data/readings.csv'), encoding='utf8') as f:
        fixed = {r['w']: r['y'] for r in csv.DictReader(f)}
    for w, y in fixed.items():
        full[w] = (min(3000, full.get(w, (3000,))[0]), y)
    # 短い語の組み合わせで同じ読みになる語は省いて軽くする
    kept = {}
    for w in sorted(full, key=len):
        if w in fixed or convert(w, kept) != full[w][1]:
            kept[w] = full[w]
    with open(OUT, 'w', encoding='utf8') as o:
        o.write('w,y,c\n')
        for w in sorted(kept):
            o.write(f'{w},{kept[w][1]},{kept[w][0]}\n')
    print(f'{len(full)}語 → {len(kept)}語, {os.path.getsize(OUT) / 1e6:.1f}MB')


main()
