// ============================================================
//  Kotonoha — Claude(Anthropic) APIプロキシ (Vercel Serverless Function)
//
//  会話生成と、画像プロンプト設計(aiArtDirector)に使う Claude API を、
//  サーバー側で代理実行します。APIキーをブラウザに出さないための仕組みです。
//
//  必要な環境変数(Vercelのダッシュボードで設定):
//   ANTHROPIC_API_KEY = あなたのAnthropic APIキー(sk-ant-...)
//   取得先: https://console.anthropic.com/  (従量課金。クレジットの購入が必要)
// ============================================================

export default async function handler(req, res) {
  // ---- CORS ----
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'POSTのみ対応しています' });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(401).json({
      error: 'ANTHROPIC_API_KEY が設定されていません。Vercelの環境変数に追加してください。'
    });
  }

  // リクエストボディ(model, max_tokens, system, messages など)をそのまま転送
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  body = body || {};

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(body),
    });
    const data = await r.json();
    return res.status(r.status).json(data);
  } catch (e) {
    return res.status(502).json({ error: 'Anthropic APIに接続できませんでした: ' + (e.message || '') });
  }
}
