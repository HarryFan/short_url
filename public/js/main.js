document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('shortenForm');
    const longUrlInput = document.getElementById('longUrl');
    const resultDiv = document.getElementById('result');
    const shortUrlLink = document.getElementById('shortUrl');
    const copyBtn = document.getElementById('copyBtn');
    const historyList = document.getElementById('historyList');
    let currentShortUrl = '';

    // 從 localStorage 載入歷史記錄
    let urlHistory = JSON.parse(localStorage.getItem('urlHistory')) || [];
    renderHistory();

    // 表單提交處理
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const longUrl = longUrlInput.value.trim();
        if (!longUrl) return;

        const shortenBtn = document.getElementById('shortenBtn');
        shortenBtn.disabled = true;
        shortenBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 處理中...';

        try {
            const response = await fetch('/api/shorten', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ longUrl }),
            });

            const data = await response.json();

            if (response.ok) {
                // 顯示結果
                currentShortUrl = data.shortUrl;
                shortUrlLink.href = currentShortUrl;
                shortUrlLink.textContent = currentShortUrl;
                resultDiv.className = 'result success';
                
                // 添加到歷史記錄
                addToHistory({
                    code: data.code,
                    shortUrl: data.shortUrl,
                    longUrl,
                    createdAt: new Date().toISOString()
                });
            } else {
                showError(data.error || '發生錯誤，請稍後再試');
            }
        } catch (error) {
            console.error('Error:', error);
            showError('無法連接到伺服器，請稍後再試');
        } finally {
            shortenBtn.disabled = false;
            shortenBtn.innerHTML = '<i class="fas fa-link"></i> 產生短網址';
        }
    });

    // 複製短網址
    copyBtn.addEventListener('click', () => {
        if (!currentShortUrl) return;
        
        navigator.clipboard.writeText(currentShortUrl).then(() => {
            const originalText = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="fas fa-check"></i> 已複製！';
            copyBtn.classList.add('copied');
            
            setTimeout(() => {
                copyBtn.innerHTML = originalText;
                copyBtn.classList.remove('copied');
            }, 2000);
        }).catch(err => {
            console.error('複製失敗:', err);
        });
    });

    // 添加到歷史記錄
    function addToHistory(urlData) {
        // 檢查是否已存在相同的長網址
        const existingIndex = urlHistory.findIndex(item => item.longUrl === urlData.longUrl);
        
        if (existingIndex !== -1) {
            // 如果已存在，更新時間戳
            urlHistory[existingIndex].createdAt = urlData.createdAt;
        } else {
            // 否則添加到開頭
            urlHistory.unshift(urlData);
            // 限制歷史記錄數量
            if (urlHistory.length > 50) {
                urlHistory = urlHistory.slice(0, 50);
            }
        }
        
        // 保存到 localStorage
        localStorage.setItem('urlHistory', JSON.stringify(urlHistory));
        
        // 重新渲染歷史記錄
        renderHistory();
    }

    // 渲染歷史記錄
    function renderHistory() {
        if (urlHistory.length === 0) {
            historyList.innerHTML = '<p style="text-align: center; color: var(--dark-gray);">還沒有歷史記錄</p>';
            return;
        }

        const historyItems = urlHistory.map(item => {
            const date = new Date(item.createdAt);
            const formattedDate = date.toLocaleString('zh-TW');
            
            return `
                <li class="history-item">
                    <div>
                        <a href="${item.shortUrl}" target="_blank">${item.shortUrl}</a>
                        <div class="long-url" title="${item.longUrl}">${truncateText(item.longUrl, 50)}</div>
                    </div>
                    <div class="time">${formattedDate}</div>
                </li>
            `;
        }).join('');

        historyList.innerHTML = historyItems;
    }

    // 顯示錯誤訊息
    function showError(message) {
        resultDiv.className = 'result error';
        resultDiv.innerHTML = `<h3>錯誤</h3><p>${message}</p>`;
    }

    // 截斷過長的文字
    function truncateText(text, maxLength) {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    }
});
