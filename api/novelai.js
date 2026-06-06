// ============================================================
//  Kotonoha — NovelAI 画像生成プロキシ (Vercel Serverless Function)
//
//  このファイルをプロジェクトの「api/」フォルダに置くと、
//  Vercel が自動的に  https://あなたのアプリ.vercel.app/api/novelai
//  というエンドポイントとして公開します。
//
//  役割:
//   - ブラウザから直接呼べない NovelAI API を、サーバー側で代理実行する(CORS回避)
//   - NovelAIキー(Persistent API Token)をサーバー側に隠す
//   - NovelAIが返すZIPから画像(PNG)を取り出し、base64で返す
//
//  必要な環境変数(Vercelのダッシュボードで設定):
//   NOVELAI_TOKEN = あなたのNovelAI永続トークン(pst-...)
//   ※ アプリ側のキー入力欄から送る運用にする場合は未設定でも可
// ============================================================

import zlib from 'zlib';

export default async function handler(req, res) {
  // ---- CORS ヘッダー(どのオリジンからでも呼べるように) ----
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // プリフライト(OPTIONS)に即答
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'POSTのみ対応しています' });
  }

  // ---- リクエストボディの取得 ----
  // Vercelは Content-Type: application/json を自動でパースするが、念のため両対応
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  body = body || {};

  // ---- NovelAIキーの決定(リクエスト優先、なければ環境変数) ----
  const token = body.apiKey || process.env.NOVELAI_TOKEN;
  if (!token) {
    return res.status(401).json({
      error: 'NovelAIキーがありません。Vercelの環境変数 NOVELAI_TOKEN を設定するか、アプリのキー欄に入力してください。'
    });
  }

  const input = (body.input || '').trim();
  if (!input) {
    return res.status(400).json({ error: 'プロンプト(input)が空です' });
  }
  const negative = (body.negative_prompt || '').trim();

  // ---- NovelAIへのリクエスト本体 ----
  const naiBody = {
    input,
    model: body.model || 'nai-diffusion-3',
    action: 'generate',
    parameters: {
      params_version: 3,
      width: 832,
      height: 1216,
      scale: 5,
      sampler: 'k_euler_ancestral',
      steps: 28,
      n_samples: 1,
      ucPreset: 0,
      qualityToggle: true,
      sm: false,
      sm_dyn: false,
      seed: Math.floor(Math.random() * 4294967295),
      negative_prompt: negative,
      ...(body.parameters || {}),
    },
  };

  // ---- NovelAI 呼び出し ----
  let naiRes;
  try {
    naiRes = await fetch('https://image.novelai.net/ai/generate-image', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(naiBody),
    });
  } catch (e) {
    return res.status(502).json({ error: 'NovelAIに接続できませんでした: ' + (e.message || '') });
  }

  if (!naiRes.ok) {
    const text = await naiRes.text().catch(() => '');
    let msg = `NovelAIエラー (${naiRes.status})`;
    if (naiRes.status === 401) msg = 'NovelAIキーが無効です。Persistent API Tokenを確認してください。';
    else if (naiRes.status === 402) msg = 'NovelAIのAnlas(クレジット)不足、または有料サブスクリプションが必要です。';
    else if (naiRes.status === 429) msg = 'NovelAIのレート制限です。少し待ってから再試行してください。';
    return res.status(naiRes.status).json({ error: msg + (text ? ` / ${text.slice(0, 200)}` : '') });
  }

  // ---- ZIPレスポンスから画像(PNG)を取り出す ----
  let zipBuf;
  try {
    zipBuf = Buffer.from(await naiRes.arrayBuffer());
  } catch (e) {
    return res.status(500).json({ error: 'レスポンスの読み取りに失敗しました' });
  }

  const png = extractPng(zipBuf);
  if (!png) {
    return res.status(500).json({ error: '画像の取り出しに失敗しました(ZIP解析エラー)' });
  }

  return res.status(200).json({
    image: 'data:image/png;base64,' + png.toString('base64'),
  });
}

// ZIPバッファから最初のPNGを取り出す。STORE(無圧縮)とDEFLATEの両方に対応。
function extractPng(buf) {
  // 1) ローカルファイルヘッダ(PK\x03\x04)を探してパース
  for (let off = 0; off + 30 <= buf.length; off++) {
    if (buf.readUInt32LE(off) === 0x04034b50) {
      const method = buf.readUInt16LE(off + 8);
      const compSize = buf.readUInt32LE(off + 18);
      const nameLen = buf.readUInt16LE(off + 26);
      const extraLen = buf.readUInt16LE(off + 28);
      const dataStart = off + 30 + nameLen + extraLen;
      if (compSize > 0 && dataStart + compSize <= buf.length) {
        const data = buf.subarray(dataStart, dataStart + compSize);
        if (method === 0) return data;                  // STORE(無圧縮)
        if (method === 8) {                              // DEFLATE
          try { return zlib.inflateRawSync(data); } catch { /* fall through */ }
        }
      }
      break;
    }
  }
  // 2) フォールバック :PNGシグネチャ〜IENDを直接探す
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const s = buf.indexOf(sig);
  if (s === -1) return null;
  const iend = Buffer.from([0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]);
  const e = buf.indexOf(iend, s + 8);
  if (e === -1) return null;
  return buf.subarray(s, e + 8);
}
