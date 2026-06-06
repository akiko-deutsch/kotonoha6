# ことのは（Kotonoha）— デプロイ手順（ターミナル不要）

このフォルダは、そのまま GitHub にアップして Vercel につなぐだけで動く、完成プロジェクトです。
**パソコンに何かをインストールしたり、ターミナルでコマンドを打つ必要はありません。**
組み立て（ビルド）は Vercel が自動でやってくれます。

---

## 用意する鍵は2つ

このアプリは2つのAIを使うので、鍵（APIキー）が2つ要ります。

| 鍵 | 用途 | 取得先 | 費用 |
|----|------|--------|------|
| **ANTHROPIC_API_KEY** | キャラとの会話・画像プロンプト設計 | https://console.anthropic.com/ | 従量課金（1メッセージ数円程度） |
| **NOVELAI_TOKEN** | アバター画像の生成 | NovelAIのユーザー設定 → Account → Get Persistent API Token | NovelAIのサブスク＋Anlas |

> ※ Anthropic はクレジット（前払い残高）を購入しておく必要があります。少額（例：5ドル）で十分始められます。

---

## 手順1 : GitHub にこのフォルダをアップロード

1. [github.com](https://github.com) にログイン（無ければ無料登録）
2. 右上の「＋」→ **「New repository」**
3. 名前を `kotonoha` などにして、**「Create repository」**
4. 次の画面で **「uploading an existing file」** のリンクをクリック
5. **このフォルダの中身を、ファイル・フォルダごとまるごとドラッグ＆ドロップ**
   - `api`, `src` フォルダや、`package.json`, `index.html` などすべて
   - （`node_modules` は無くてOK。元々入っていません）
6. 下の **「Commit changes」** を押す

---

## 手順2 : Vercel につなぐ

1. [vercel.com](https://vercel.com) に **GitHubアカウントでlog in**
2. **「Add New」→「Project」**
3. さきほどの `kotonoha` リポジトリの **「Import」** を押す
4. Framework は **Vite** が自動で選ばれます（そのままでOK）
5. **まだ Deploy を押さない！** 先に環境変数を設定します ↓

---

## 手順3 : 鍵（環境変数）を設定

Import 画面の **「Environment Variables」** を開いて、2つ追加します。

1つ目：
- Name: `ANTHROPIC_API_KEY`
- Value: あなたの Anthropic キー（`sk-ant-...`）

2つ目：
- Name: `NOVELAI_TOKEN`
- Value: あなたの NovelAI トークン（`pst-...`）

それぞれ「Add」してから、**「Deploy」** を押します。

---

## 手順4 : 完成！

1分ほどで `https://kotonoha-xxxx.vercel.app` のようなURLがもらえます。
スマホでもPCでも、そのURLを開けば「ことのは」が使えます。

- キャラと会話する → そのまま動きます
- アバター画像を作る → 「作成」→「✦ AIでアバター画像を作る」→「生成する」
  - **NovelAIキー欄は空欄でOK**（手順3で環境変数に入れたため）

---

## うまくいかないとき

**会話が返ってこない / エラーになる**
→ `ANTHROPIC_API_KEY` が正しいか、Anthropicのクレジット残高があるか確認。
　環境変数を変えたら、Vercelの「Deployments」→最新→「Redeploy」で再デプロイ。

**画像生成で「画像サーバーに接続できませんでした」**
→ `api` フォルダがちゃんとアップされているか確認（`api/novelai.js` と `api/claude.js`）。

**画像生成で「NovelAIキーが無効」(401)**
→ `NOVELAI_TOKEN` を確認。設定変更後は再デプロイが必要。

**画像生成で「Anlas不足」(402)**
→ NovelAIの有料サブスクが必要です。無料アカウントでは画像APIは使えません。

---

## フォルダ構成（参考）

```
kotonoha/
├── api/
│   ├── claude.js       ← 会話・プロンプト設計のプロキシ
│   └── novelai.js      ← 画像生成のプロキシ
├── src/
│   ├── App.jsx
│   ├── kotonoha_chat.jsx  ← アプリ本体
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.js
└── .gitignore
```

会話の鍵も画像の鍵もサーバー側に隠れるので、ブラウザには一切出ません（安全）。
