// ==========================================
// 1. Mock Data 與 Supabase 接口預留
// ==========================================

const mockBranchData = [
    { id: 1, name: '一館', image_url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=400&q=80' },
    { id: 2, name: '二館', image_url: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=400&q=80' },
    { id: 3, name: '三館', image_url: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=400&q=80' }
];

const mockRoomData = [
    { id: 1, name: '簡約雙人房', hall_type: '一館', image_url: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80' },
    { id: 2, name: '溫馨四人房', hall_type: '二館', image_url: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80' },
    { id: 3, name: '景觀家庭房', hall_type: '三館', image_url: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=800&q=80' },
    { id: 4, name: '豪華海景套房', hall_type: '一館', image_url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80' }
];

const mockContactData = {
    address: { '一館': '台北市某某路1號', '二館': '台北市某某路2號', '三館': '台北市某某路3號' },
    phone: '02-1234-5678',
    line: '@melodylodge'
};

async function fetchData(tableName) {
    // 預留未來 Supabase 語法
    if (tableName === 'branches') return mockBranchData;
    if (tableName === 'rooms') return mockRoomData;
    if (tableName === 'contact') return mockContactData;
}

// ==========================================
// 2. 初始化與畫面渲染
// ==========================================

document.addEventListener('DOMContentLoaded', async () => {
    try {
        const branches = await fetchData('branches');
        const rooms = await fetchData('rooms');
        const contact = await fetchData('contact');

        renderBranches(branches);
        initRoomCarousel(rooms);
        renderContact(contact);
        initHeroCarousel();
    } catch (error) {
        console.error("資料載入發生錯誤:", error);
    }
});

function renderBranches(branches) {
    const container = document.getElementById('branch-container');
    container.innerHTML = '';
    branches.forEach(branch => {
        container.innerHTML += `
            <div class="branch-card">
                <div class="branch-title">${branch.name}</div>
                <div class="branch-img-container">
                    <img src="${branch.image_url}" alt="${branch.name}">
                </div>
                <a href="detail.html?hall=${branch.id}" class="btn-pill btn-invert">more</a>
            </div>
        `;
    });
}

function renderContact(contact) {
    const container = document.getElementById('contact-info');
    container.innerHTML = `
        <p>地址</p>
        <p>一館：${contact.address['一館']}</p>
        <p>二館：${contact.address['二館']}</p>
        <p>三館：${contact.address['三館']}</p>
        <br>
        <p>客服電話：${contact.phone}</p>
        <p>官方 line：${contact.line}</p>
    `;
}

// ==========================================
// 3. 第三屏：3D 輪播動畫邏輯
// ==========================================
function initRoomCarousel(rooms) {
    const carousel = document.getElementById('room-carousel');
    let currentIndex = 0;

    function renderCarousel() {
        carousel.innerHTML = ''; // 清空重新渲染
        rooms.forEach((room, index) => {
            const card = document.createElement('div');
            
            // 計算這張照片目前應該在哪個位置 (左、中、右、隱藏)
            let positionClass = 'hidden';
            if (index === currentIndex) {
                positionClass = 'center';
            } else if (index === (currentIndex - 1 + rooms.length) % rooms.length) {
                positionClass = 'left';
            } else if (index === (currentIndex + 1) % rooms.length) {
                positionClass = 'right';
            }

            card.className = `room-card ${positionClass}`;
            card.innerHTML = `
                <img src="${room.image_url}" alt="${room.name}">
                <div class="room-info-overlay">
                    <span>${room.hall_type}</span>
                    <span>${room.name}</span>
                </div>
            `;

            // 點擊中間的圖可以跳轉
            card.onclick = () => {
                if (card.classList.contains('center')) {
                    window.location.href = `detail.html?room=${room.id}`;
                }
            };
            
            carousel.appendChild(card);
        });
    }

    // 綁定左右按鈕事件
    document.getElementById('room-prev').addEventListener('click', () => {
        currentIndex = (currentIndex - 1 + rooms.length) % rooms.length;
        renderCarousel();
    });

    document.getElementById('room-next').addEventListener('click', () => {
        currentIndex = (currentIndex + 1) % rooms.length;
        renderCarousel();
    });

    // 初始渲染
    renderCarousel();
}

// 第一屏簡單的輪播點點示意
function initHeroCarousel() {
    const dotsContainer = document.getElementById('hero-dots');
    dotsContainer.innerHTML = '';
    for(let i=0; i<3; i++) {
        const dot = document.createElement('div');
        dot.className = i === 0 ? 'dot active' : 'dot';
        dotsContainer.appendChild(dot);
    }
}