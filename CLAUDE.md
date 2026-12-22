# 指文字ひょうじ

言葉を日本の指文字に変え、3Dの手で見せる静的Webアプリ。仕様は `SPEC.md` にある。作業の前に読む。

## コマンド

- `npm install` 初回だけ。テストには `npx playwright install chromium` も必要
- `npm start` アプリは http://127.0.0.1:8080/ 、手の形の一覧は `/sheet.html`（`?chars=はばぱ`、`&view=self` が使える）
- `npm test` 動作確認。画像を `shots/` に出す
- `npm run dict` `data/readings.csv` を変えたあと `public/words.csv` を作り直す（Python 3 が必要）

## 決まり

- 画面の文言と説明は日本語。利用者とも日本語で話す
- ビルド工程はない。`public/` をそのまま公開する
- 手の形を変えたら、相手側と自分側の両方の絵を目で確かめる。テストは形の正しさを判定しない
- 指文字の形や動きは推測で決めない。資料で確かめ、分からなければ利用者に聞く
- 「は」は2本の指が分かれて見える向きを保つ
- `words.csv` は直接直さない。読みの修正は `data/readings.csv` に書く
- `yomi()`（index.html）と `convert()`（build_dict.py）は同じ計算に保つ
- 他人の指文字イラストを取り込まない。ライセンスのファイルを消さない
