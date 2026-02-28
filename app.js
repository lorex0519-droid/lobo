// 1. 設定你的 Supabase (請替換成你的金鑰)
const SUPABASE_URL = 'https://bwiqclfapgbngjhxlmdb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_QpFfdPwZDs2Eq1UBGSvOkQ_oRRGTsDp';
const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// 2. 啟動時抓取資料
document.addEventListener('DOMContentLoaded', async () => {
    await loadBuildingData();
});

async function loadBuildingData() {
    const { data, error } = await _supabase
        .from('rooms') // 假設你的資料表叫 rooms
        .select('*');

    if (error) {
        console.error('抓取失敗:', error);
        return;
    }

    const container = document.getElementById('buildings-app');
    container.innerHTML = ''; // 清除載入中文字

    // 過濾出 一館、二館、三館 的代表資料 (這裡假設你資料表有 building 欄位)
    const buildings = ['一館', '二館', '三館'];
    
    buildings.forEach(name => {
        const info = data.find(r => r.building === name) || { title: name, description: '暫無介紹', image_url: '' };
        
        const cardHtml = `
            <div class="building-card">
                <div class="b-title">${name}</div>
                <div class="b-intro">${info.description}</div>
                <div class="b-photo">
                    ${info.image_url ? `<img src="${info.image_url}">` : '照片'}
                </div>
                <div class="more-wrapper">
                    <button class="more-btn" onclick="goToDetail('${name}')">more</button>
                </div>
            </div>
        `;
        container.innerHTML += cardHtml;
    });
}

function goToDetail(name) {
    // 點擊 more 跳轉到詳情頁，並帶上參數
    window.location.href = `details.html?building=${encodeURIComponent(name)}`;
}