const express = require('express');
const cors = require('cors');
const { nanoid } = require('nanoid');

const app = express();
const port = process.env.PORT || 3000;
const path = require('path');

// 提供靜態文件
app.use(express.static(path.join(__dirname, '../public')));

// 啟用 CORS
app.use(cors());
// 解析 JSON 請求體
app.use(express.json());

// 儲存短網址的資料庫（記憶體中）
const urlDatabase = {};

// 產生唯一的短碼
function generateUniqueCode() {
  let code;
  do {
    code = nanoid(6);
  } while (urlDatabase[code]);
  return code;
}

// 建立短網址
app.post('/api/shorten', (req, res) => {
  try {
    const { longUrl } = req.body;
    
    // 驗證輸入
    if (!longUrl) {
      return res.status(400).json({ error: '請提供長網址' });
    }
    
    // 檢查 URL 格式
    try {
      new URL(longUrl);
    } catch (err) {
      return res.status(400).json({ error: '無效的網址格式' });
    }
    
    // 產生短碼並儲存
    const code = generateUniqueCode();
    urlDatabase[code] = {
      longUrl,
      createdAt: new Date().toISOString()
    };
    
    // 回傳結果
    res.json({
      code,
      shortUrl: `${req.protocol}://${req.get('host')}/${code}`
    });
  } catch (error) {
    console.error('Error creating short URL:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// 短網址轉址
app.get('/:code', (req, res) => {
  try {
    const { code } = req.params;
    const urlData = urlDatabase[code];
    
    if (!urlData) {
      return res.status(404).json({ error: '短網址不存在' });
    }
    
    // 執行 302 重定向
    res.redirect(302, urlData.longUrl);
  } catch (error) {
    console.error('Error redirecting:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// 查詢短網址資訊
app.get('/api/info/:code', (req, res) => {
  try {
    const { code } = req.params;
    const urlData = urlDatabase[code];
    
    if (!urlData) {
      return res.status(404).json({ error: '短網址不存在' });
    }
    
    res.json({
      longUrl: urlData.longUrl,
      createdAt: urlData.createdAt
    });
  } catch (error) {
    console.error('Error getting URL info:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// 根路徑返回首頁
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// 導出 app 但不啟動服務
module.exports = app;

// 如果是直接執行此文件，則啟動服務
if (require.main === module) {
  app.listen(port, () => {
    console.log(`短網址服務運行在 http://localhost:${port}`);
  });
}
