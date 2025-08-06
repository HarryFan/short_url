
# 📄 短網址服務系統設計文件（Software Design Document, SDD）

## 一、專案概述

本專案為一個簡易短網址服務（URL Shortener），以 Node.js + Express 開發，採用 In-Memory 儲存資料，不使用資料庫，適合教學示範、快速原型開發、Live Demo 使用。

---

## 二、開發技術

| 類型 | 工具 |
|------|------|
| 語言 | JavaScript (ES6+) |
| 執行環境 | Node.js |
| 框架 | Express |
| 第三方套件 | nanoid（產生短碼） |
| 測試工具 | REST Client（.http 檔）|

---

## 三、功能模組

### 1. 短網址產生
- 接收使用者提供的長網址
- 檢查合法性後產生短碼
- 將短碼與原始網址記錄到記憶體中

### 2. 短碼轉址
- 使用者訪問短碼網址時，自動轉址至原始長網址

### 3. 查詢短碼資訊
- 查詢短碼對應的原始網址與建立時間

---

## 四、API 設計（RESTful）

### 1. `POST /api/shorten`
建立短網址

```json
Request:
{
  "longUrl": "https://example.com"
}

Response:
{
  "code": "abc123",
  "shortUrl": "http://localhost:3000/abc123"
}
````

---

### 2. `GET /:code`

使用短碼轉址

* 成功：302 redirect
* 失敗：

```json
{
  "error": "短網址不存在"
}
```

---

### 3. `GET /api/info/:code`

查詢短碼資訊

```json
Response:
{
  "longUrl": "https://example.com",
  "createdAt": "2025-08-06T10:00:00.000Z"
}
```

---

## 五、資料結構設計（In-Memory）

使用全域物件 `urlDatabase` 儲存資料：

```js
const urlDatabase = {
  "abc123": {
    longUrl: "https://example.com",
    createdAt: "2025-08-06T10:00:00.000Z"
  }
};
```

---

## 六、短碼產生邏輯

* 使用 `nanoid` 產生隨機短碼
* 長度預設為 6 碼，可調整
* 若碰撞（短碼已存在），重試直到唯一為止

```js
const { nanoid } = require('nanoid');

function generateUniqueCode() {
  let code;
  do {
    code = nanoid(6);
  } while (urlDatabase[code]);
  return code;
}
```

---

## 七、.http 測試範例

```http
### 建立短碼
POST http://localhost:3000/api/shorten
Content-Type: application/json

{
  "longUrl": "https://google.com"
}

### 查詢短碼資訊
GET http://localhost:3000/api/info/abc123

### 轉址
GET http://localhost:3000/abc123

### 錯誤：空網址
POST http://localhost:3000/api/shorten
Content-Type: application/json

{
  "longUrl": ""
}

### 錯誤：查無短碼
GET http://localhost:3000/api/info/notexist
```

---
