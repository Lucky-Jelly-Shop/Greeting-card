# 岁 笺 集 · Letters Through Time — 3D 互动贺卡工作台

基于 `interactive-greeting-card` 3D WebGL 引擎打造的原创节日互动贺卡平台，预置 **圣诞** 与 **元旦** 双主题，采用原创 **丝带礼匣** 与 **星幕启封** 拆封仪式，支持往贺卡夹层塞入八音盒旋律、心意兑换券、悄悄话与隐藏照片，并支持导出 **带二维码的贺卡封面分享图（PNG）** 与 **离线 3D 贺卡（HTML）**。

## 目录结构

- `server/index.js` — Express 后端入口（静态资源、卡片存储、AI 生图、支付宝收银台与回调验签）
- `server/services/aiImage.js` — AI 生图服务（支持用户自带 Key / Base URL 与平台 ¥9.90 付费代绘）
- `server/services/payment.js` — 支付宝电脑网站支付接入（`alipay.trade.page.pay` 下单、`alipay.trade.query` 主动查单、RSA2 异步通知验签），同时支持 `mock` 本地联调
- `server/services/cardStore.js` — 贺卡 JSON 与上传图片本地持久化（`data/`）
- `public/vendor/greeting-card.js` — `interactive-greeting-card` 3D WebGL 渲染引擎
- `public/presets/` — 圣诞与元旦预设封面插画
- `src/` — React 18 前端应用（首页、制作工作台、收件人拆封页）

## 快速启动

1. 复制环境变量文件：
   ```bash
   cp .env.example .env
   ```
2. 安装依赖并启动开发环境（前端 Vite `:5173` + 后端 Express `:3000`）：
   ```bash
   npm install
   npm run dev
   ```
3. 生产构建与启动：
   ```bash
   npm run build
   npm start
   ```

## 接入支付宝（Vibe Pay / AI 付）与 AI 生图

### 1. 平台 AI 生图配置（已支持 `api.alice.fans`）
```env
PLATFORM_IMAGE_API_KEY=你的生图Key
PLATFORM_IMAGE_BASE_URL=https://api.alice.fans/api/v1
PLATFORM_IMAGE_MODEL=volcengine/doubao-seedream-5-0
AI_IMAGE_PRICE_CENTS=990
```

### 2. 支付宝收款配置（`alipay-sdk`）
已集成 `alipay.trade.page.pay`（扫码/登录收银台）、`alipay.trade.query`（主动查单）及 `/api/payment/webhook`（RSA2 异步验签），并防重放（每笔 ¥9.90 订单仅限消费一次）。

在 `.env` 中填入你的支付宝应用或沙箱参数即可启用：
```env
PAYMENT_PROVIDER=alipay
ALIPAY_SANDBOX=true                  # 正式上线改为 false
APP_PUBLIC_URL=https://你的域名       # 用于拼接 return_url / notify_url
ALIPAY_APP_ID=202100xxxxxxxxxx
ALIPAY_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\n...\n-----END RSA PRIVATE KEY-----"
ALIPAY_PUBLIC_KEY="-----BEGIN PUBLIC KEY-----\n...\n-----END PUBLIC KEY-----"
```
> 若希望不填支付宝密钥先跑通流程，可将 `PAYMENT_PROVIDER=mock` 体验本地模拟支付；也可直接使用支付宝官方工具 `npx -y @alipay/alipay-aipay@latest install` 完成签约与沙箱配置。
