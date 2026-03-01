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
        
        // 加入這行：啟動滾動進場動畫
        initScrollReveal(); 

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
// 3. 第三屏：3D 輪播動畫邏輯 (修復動畫瞬間切換問題)
// ==========================================
function initRoomCarousel(rooms) {
    const carousel = document.getElementById('room-carousel');
    let currentIndex = 0;

    // 第一步：只在「初始化」時建立一次 DOM 節點，不要每次點擊都刪除
    carousel.innerHTML = ''; 
    rooms.forEach((room) => {
        const card = document.createElement('div');
        card.className = 'room-card hidden'; // 預設全部隱藏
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

    // 取得剛剛建立好的所有卡片
    const cards = carousel.querySelectorAll('.room-card');

    // 第二步：建立專門「更新狀態」的函式，只改 class 不刪除節點
    function updateCarousel() {
        cards.forEach((card, index) => {
            // 先把狀態洗掉，保留基礎的 room-card
            card.className = 'room-card';

            // 根據當前的 currentIndex 給予新的狀態
            if (index === currentIndex) {
                card.classList.add('center');
            } else if (index === (currentIndex - 1 + rooms.length) % rooms.length) {
                card.classList.add('left');
            } else if (index === (currentIndex + 1) % rooms.length) {
                card.classList.add('right');
            } else {
                card.classList.add('hidden');
            }
        });
    }

    // 第三步：綁定左右按鈕事件
    // 注意這裡我們需要先移除舊的監聽器，避免重複綁定。最快的方式是直接覆蓋 onclick
    document.getElementById('room-prev').onclick = () => {
        currentIndex = (currentIndex - 1 + rooms.length) % rooms.length;
        updateCarousel();
    };

    document.getElementById('room-next').onclick = () => {
        currentIndex = (currentIndex + 1) % rooms.length;
        updateCarousel();
    };

    // 初始執行一次，讓第一張圖顯示出來
    updateCarousel();
}

// 第一屏：滑鼠與觸控拖曳輪播 (無限循環 + 感應區修復)
function initHeroCarousel() {
    const carousel = document.getElementById('hero-carousel'); // 新增：抓取外層固定容器
    const track = document.getElementById('hero-track');
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('#hero-dots .dot');
    
    // 這裡放入 3 張第一屏的輪播圖
    const heroImages = [
        'https://images.unsplash.com/photo-1542314831-c6a4d14d8855?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80'
    ];
    
    // 載入圖片
    slides.forEach((slide, index) => {
        slide.src = heroImages[index];
    });

    let isDragging = false;
    let startPos = 0;
    let currentTranslate = 0;
    let prevTranslate = 0;
    let currentIndex = 0;

    // --- 重點修正：將監聽事件全部綁定在固定的 carousel 外層上 ---
    carousel.addEventListener('mousedown', dragStart);
    carousel.addEventListener('touchstart', dragStart, {passive: true});
    
    carousel.addEventListener('mouseup', dragEnd);
    carousel.addEventListener('mouseleave', dragEnd);
    carousel.addEventListener('touchend', dragEnd);
    
    carousel.addEventListener('mousemove', dragMove);
    carousel.addEventListener('touchmove', dragMove, {passive: true});

    // 取得當前 X 座標 (判斷是滑鼠還是手指)
    function getPositionX(event) {
        return event.type.includes('mouse') ? event.pageX : event.touches[0].clientX;
    }

    function dragStart(event) {
        isDragging = true;
        startPos = getPositionX(event);
        track.style.transition = 'none'; // 拖曳時取消動畫，緊跟游標
    }

    function dragMove(event) {
        if (!isDragging) return;
        const currentPosition = getPositionX(event);
        currentTranslate = prevTranslate + currentPosition - startPos;
        track.style.transform = `translateX(${currentTranslate}px)`;
    }

    function dragEnd() {
        if (!isDragging) return;
        isDragging = false;
        
        const movedBy = currentTranslate - prevTranslate;
        track.style.transition = 'transform 0.3s ease-out'; // 放開時恢復動畫

        // 只要滑動超過 50px 就視為切換
        if (movedBy < -50) {
            currentIndex += 1; // 往左滑 (看下一張)
        } else if (movedBy > 50) {
            currentIndex -= 1; // 往右滑 (看上一張)
        }

        // --- 無限循環核心邏輯 ---
        if (currentIndex >= slides.length) {
            currentIndex = 0; // 到最後一張時再往左滑，回到第一張
        } else if (currentIndex < 0) {
            currentIndex = slides.length - 1; // 在第一張時往右滑，跳到最後一張
        }

        updateCarouselPosition();
    }

    function updateCarouselPosition() {
        // 確保寬度抓取正確
        const slideWidth = carousel.clientWidth; 
        currentTranslate = currentIndex * -slideWidth;
        prevTranslate = currentTranslate;
        track.style.transform = `translateX(${currentTranslate}px)`;

        // 同步更新旁邊的點點
        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === currentIndex);
        });
    }

    // 點擊點點也能直接切換
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            currentIndex = index;
            updateCarouselPosition();
        });
    });

    // 視窗大小改變時，重新對齊位置以免跑版
    window.addEventListener('resize', updateCarouselPosition);
}

// ==========================================
// 4. 滾動進場動畫 (Scroll Reveal)
// ==========================================
function initScrollReveal() {
    // 1. 自動幫第二屏與第三屏的重要元素加上 .reveal 類別 (就不用去改 HTML 了)
    const elementsToReveal = document.querySelectorAll('.branch-card, .room-section-header, .carousel-3d-container, .room-bottom-links');
    
    elementsToReveal.forEach(el => {
        el.classList.add('reveal');
    });

    // 2. 設定觀察器：當元素露出畫面 15% 時觸發動畫
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // 如果你希望往上滑回去時動畫不會重複播放，可以把下面這行解除註解：
                // observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    // 3. 開始觀察這些元素
    elementsToReveal.forEach(el => observer.observe(el));
}