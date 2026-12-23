# 指文字ひょうじ

言葉を入力すると、日本の指文字を3Dの手で表示するWebアプリ。

**公開ページ: https://kamemamo.github.io/yubimoji/**

```
npm install
npm start
```

http://127.0.0.1:8080/ を開く。公開するときは `public/` の中身をそのままサーバーに置く。

- 仕様: [SPEC.md](SPEC.md)
- Claude Code 向けの説明: [CLAUDE.md](CLAUDE.md)

## ライセンス

自作の部分は [MITライセンス](LICENSE)。次の3つは、それぞれの条件に従う。

- 漢字の読み辞書 `public/words.csv`（IPADIC を加工）: [words-license.txt](public/words-license.txt)
- three.js `public/three.min.js`: [three-license.txt](public/three-license.txt)
- 手の検出モデル `tools/hand_landmarker.task`（MediaPipe、Apache License 2.0。読み取りの試作だけで使う）: [hand_landmarker-license.txt](tools/hand_landmarker-license.txt)
