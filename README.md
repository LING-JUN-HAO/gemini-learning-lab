# NestJS Gemini Practice

這是一個最小可跑的 NestJS 練習環境，只保留最基本的 Gemini API 呼叫方式。

## 需求

- Node.js 20+
- pnpm
- Google AI Studio API key

## 安裝

```bash
pnpm install
cp .env.example .env
```

把 `.env` 裡的 `GEMINI_API_KEY` 改成你自己的金鑰。環境變數設定集中在 `config/env.ts`。

## 啟動

```bash
pnpm start:dev
```

預設會跑在 `http://localhost:3000`。

## API

### 生成文字

```bash
curl -X POST http://localhost:3000/gemini \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "請用 3 點介紹 NestJS 適合做什麼"
  }'
```

### BMI 功能驗證

```bash
curl -X POST http://localhost:3000/bmi/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "我身高 170 公分，體重 65 公斤，請幫我算 BMI"
  }'
```
