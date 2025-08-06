#!/usr/bin/env node

const app = require('./src/app');
const port = process.env.PORT || 3000;

// 啟動伺服器
app.listen(port, () => {
  console.log(`短網址服務運行在 http://localhost:${port}`);
});
