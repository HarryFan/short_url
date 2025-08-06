# 短網址服務 (URL Shortener)

這是一個基於 Node.js + Express 的簡易短網址服務，使用記憶體儲存資料，適合教學示範和快速原型開發。

## 功能特點

- 將長網址轉換為短網址
- 短網址轉址功能
- 查詢短網碼資訊
- RESTful API 設計
- 無需資料庫，使用記憶體儲存

## 快速開始

### 安裝依賴

```bash
npm install
```

### 啟動服務

```bash
# 開發模式 (使用 nodemon 自動重啟)
npm run dev

# 生產模式
npm start
```

### 環境變數

可選，在 `.env` 文件中設置：

```
PORT=3000
```

## API 文檔

### 1. 建立短網址

```
POST /api/shorten
```

**請求範例：**

```json
{
  "longUrl": "https://example.com/very/long/url"
}
```

**成功回應：**

```json
{
  "code": "abc123",
  "shortUrl": "http://localhost:3000/abc123"
}
```

### 2. 使用短網址轉址

```
GET /:code
```

**回應：**
- 成功：302 重定向到原始網址
- 失敗：404 錯誤

### 3. 查詢短網址資訊

```
GET /api/info/:code
```

**成功回應：**

```json
{
  "longUrl": "https://example.com/very/long/url",
  "createdAt": "2025-08-06T10:00:00.000Z"
}
```

## 測試

使用 `test.http` 文件測試 API 功能。

## 授權

MIT
# short_url
