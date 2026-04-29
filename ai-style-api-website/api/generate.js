import OpenAI from 'openai';
import formidable from 'formidable';
import fs from 'fs/promises';

export const config = { api: { bodyParser: false } };

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

function parseForm(req) {
  const form = formidable({ maxFileSize: 8 * 1024 * 1024, keepExtensions: true });
  return new Promise((resolve, reject) => {
    form.parse(req, (err, fields, files) => err ? reject(err) : resolve({ fields, files }));
  });
}

function promptFor(type) {
  return `你是專業形象顧問。請根據使用者上傳的人像照片，產生「${type}分析」中文報告。限制：不要評斷美醜，不推測年齡、種族、健康、身分等敏感資訊；以可操作的造型建議為主。請只輸出 JSON，不要 Markdown。JSON 格式：{ "title": "...", "summary": "30字內摘要", "cards": [{"label":"推薦","text":"..."},{"label":"普通","text":"..."},{"label":"避免","text":"..."}], "tags": ["短標籤1","短標籤2","短標籤3","短標籤4"], "palette": ["#HEX","#HEX","#HEX","#HEX","#HEX"] }。視覺風格要像乾淨時尚的美妝雜誌分析圖卡。`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Only POST allowed' });
  if (!process.env.OPENAI_API_KEY) return res.status(500).json({ error: '缺少 OPENAI_API_KEY 環境變數' });

  try {
    const { fields, files } = await parseForm(req);
    const type = Array.isArray(fields.type) ? fields.type[0] : fields.type || '色彩';
    const imageFile = Array.isArray(files.image) ? files.image[0] : files.image;
    if (!imageFile) return res.status(400).json({ error: '請上傳圖片' });

    const buffer = await fs.readFile(imageFile.filepath);
    const mime = imageFile.mimetype || 'image/jpeg';
    const dataUrl = `data:${mime};base64,${buffer.toString('base64')}`;

    const response = await openai.responses.create({
      model: 'gpt-4.1-mini',
      input: [{
        role: 'user',
        content: [
          { type: 'input_text', text: promptFor(type) },
          { type: 'input_image', image_url: dataUrl }
        ]
      }],
      temperature: 0.7
    });

    let text = response.output_text || '{}';
    text = text.replace(/```json|```/g, '').trim();
    const json = JSON.parse(text);
    res.status(200).json(json);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'AI 生成失敗：' + (err.message || 'unknown error') });
  }
}
