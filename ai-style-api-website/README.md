# AI 個人形象分析平台｜OpenAI API 串接版

## 功能
- 選擇：色彩、髮型、髮色、妝容、穿搭
- 上傳照片
- 呼叫 OpenAI Responses API 進行影像理解
- 回傳中文分析圖卡內容
- 前端自動排版成可展示結果

## Vercel 部署
1. 將整個資料夾上傳到 GitHub
2. 到 Vercel 新增專案並匯入 GitHub repository
3. Environment Variables 新增：
   - `OPENAI_API_KEY` = 你的 OpenAI API key
4. Deploy

## 本機測試
```bash
npm install
npx vercel dev
```

## 注意
API key 必須放在伺服器端環境變數，不可寫在 index.html。
