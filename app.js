// ==========================================
// 1. 初始化 Supabase 連線
// ==========================================
const { createClient } = supabase;
const supabaseUrl = 'https://bwiqclfapgbngjhxlmdb.supabase.co'; 
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ3aXFjbGZhcGdibmdqaHhsbWRiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIyNjM3NDYsImV4cCI6MjA4NzgzOTc0Nn0.2ks4eSrU3BZICvqecTxKyIx1D30TpAeadUuQbGWEgao';
const supabaseClient = createClient(supabaseUrl, supabaseKey);

// 2. 真正去 Supabase 抓資料的函式 (已加上自動排序功能)
async function fetchData(tableName) {
    // 加上 .order('id', { ascending: true }) 讓資料庫乖乖照 id 從小到大排好
    const { data, error } = await supabaseClient
        .from(tableName)
        .select('*')
        .order('id', { ascending: true }); 

    console.log(`這是從 ${tableName} 抓回來的資料：`, data);

    if (error) {
        console.error(`抓取 ${tableName} 時發生錯誤:`, error);
        return [];
    }
    return data;
}

// ==========================================
// 2. 初始化路由 (自帶雷達探測修復版)
// ==========================================
document.addEventListener('DOMContentLoaded', async () => {
    console.log("🚀 網站載入完成，開始執行程式！");
    try {
        if (document.getElementById('branch-container')) {
            console.log("🏠 偵測到「首頁」，準備抓取首頁資料...");
            const branches = await fetchData('branches');
            const rooms = await fetchData('rooms');
            const heroImages = await fetchData('hero_images'); 
            
            // 👇 新增：去 pages 抓第一屏的介紹文字
            const pagesData = await fetchData('pages');
            const heroIntroData = pagesData.find(p => p.slug === 'hero_intro');
            if (heroIntroData && document.getElementById('hero-intro')) {
                document.getElementById('hero-intro').innerHTML = heroIntroData.content;
            }

            const featuredRooms = rooms.filter(room => room.is_featured === true);

            renderBranches(branches);
            initRoomCarousel(featuredRooms); 
            initHeroCarousel(heroImages); 
            initScrollReveal(); 
        }else if (document.querySelector('.detail-page')) {
            console.log("📖 偵測到「詳情頁」");
            const rooms = await fetchData('rooms');
            initDetailPage(rooms);
        } else if (document.querySelector('.info-page')) {
            console.log("📄 偵測到「資訊頁」");
            initInfoPage(); // 執行資訊頁邏輯
        }
    } catch (error) {
        console.error("❌ 資料載入發生錯誤:", error);
    }
});

// ==========================================
// 3. 渲染分館列表 (保留原汁原味卡片 + 旁邊加字)
// ==========================================
function renderBranches(branches) {
    const container = document.getElementById('branch-container');
    container.innerHTML = '';
    
    // 給外層一個新名字用來排版
    container.className = 'branch-list'; 

    branches.forEach((branch, index) => {
        // 第0個(一館)不反轉：文字左、卡片右
        // 第1個(二館)反轉：卡片左、文字右
        const isReverse = index % 2 !== 0 ? 'reverse' : ''; 
        
        container.innerHTML += `
            <div class="branch-row ${isReverse}">
                
                <div class="branch-text-box">
                    <p>${branch.description || '介紹文字建置中...'}</p>
                </div>
                
                <div class="branch-card">
                    <div class="branch-title">${branch.name}</div>
                    <div class="branch-img-container">
                        <img src="${branch.image_url}" alt="${branch.name}">
                    </div>
                    <a href="detail.html?hall=${branch.id}" class="btn-pill btn-invert">more</a>
                </div>

            </div>
        `;
    });
}

// ==========================================
// 4. 資訊頁專屬邏輯 (info.html) - 雙框框升級版
// ==========================================
async function initInfoPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const pageId = urlParams.get('id'); 

    const pagesData = await fetchData('pages'); 
    const currentPage = pagesData.find(p => p.slug === pageId);

    if (currentPage) {
        // 填入第一個框框的資料
        document.getElementById('info-title').innerText = currentPage.title;
        document.getElementById('info-content').innerHTML = currentPage.content;

        // 判斷：如果資料庫有填寫 title2 或 content2，就把第二個框框顯示出來！
        const box2 = document.getElementById('info-box-2');
        if (currentPage.title2 || currentPage.content2) {
            document.getElementById('info-title-2').innerText = currentPage.title2 || '';
            document.getElementById('info-content-2').innerHTML = currentPage.content2 || '';
            box2.style.display = 'block'; // 變魔術！顯示第二個框框
        } else {
            box2.style.display = 'none'; // 沒有資料就乖乖隱藏
        }

    } else {
        document.getElementById('info-title').innerText = '找不到此頁面';
        document.getElementById('info-content').innerHTML = '請確認 Supabase 資料庫中是否已建立對應的 slug 名稱，或點擊左上角返回首頁。';
    }
}

// ==========================================
// 5. 第三屏：3D 輪播動畫邏輯
// ==========================================
function initRoomCarousel(rooms) {
    const carousel = document.getElementById('room-carousel');
    let currentIndex = 0;

    carousel.innerHTML = ''; 
    rooms.forEach((room) => {
        const card = document.createElement('div');
        card.className = 'room-card hidden'; 
        card.innerHTML = `
            <img src="${room.image_url}" alt="${room.name}">
            <div class="room-info-overlay">
                <span>${room.hall_name}</span>
                <span>${room.name}</span>
            </div>
        `;

        card.onclick = () => {
            if (card.classList.contains('center')) {
                window.location.href = `detail.html?room=${room.id}`;
            }
        };
        carousel.appendChild(card);
    });

    const cards = carousel.querySelectorAll('.room-card');

    function updateCarousel() {
        if(cards.length === 0) return; 
        cards.forEach((card, index) => {
            card.className = 'room-card';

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

    document.getElementById('room-prev').onclick = () => {
        if(rooms.length === 0) return;
        currentIndex = (currentIndex - 1 + rooms.length) % rooms.length;
        updateCarousel();
    };

    document.getElementById('room-next').onclick = () => {
        if(rooms.length === 0) return;
        currentIndex = (currentIndex + 1) % rooms.length;
        updateCarousel();
    };

    updateCarousel();
}

// ==========================================
// 6. 第一屏：動態生成輪播圖 (串接 Supabase + 完美手感修復)
// ==========================================
function initHeroCarousel(heroData) {
    const carousel = document.getElementById('hero-carousel'); 
    const track = document.getElementById('hero-track');
    const dotsContainer = document.getElementById('hero-dots');

    track.innerHTML = '';
    dotsContainer.innerHTML = '';
    if(!heroData || heroData.length === 0) return;

    heroData.forEach((item, index) => {
        // 【重點修復】：加上 draggable="false"，消滅瀏覽器原生的拖曳殘影！
        track.innerHTML += `<img src="${item.image_url}" alt="Hero ${index}" class="hero-slide" draggable="false">`;
        dotsContainer.innerHTML += `<div class="dot ${index === 0 ? 'active' : ''}"></div>`;
    });

    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('#hero-dots .dot');

    let isDragging = false;
    let startPos = 0;
    let currentTranslate = 0;
    let prevTranslate = 0;
    let currentIndex = 0;

    carousel.addEventListener('mousedown', dragStart);
    carousel.addEventListener('touchstart', dragStart, {passive: true});
    carousel.addEventListener('mouseup', dragEnd);
    carousel.addEventListener('mouseleave', dragEnd);
    carousel.addEventListener('touchend', dragEnd);
    carousel.addEventListener('mousemove', dragMove);
    carousel.addEventListener('touchmove', dragMove, {passive: true});

    function getPositionX(event) {
        return event.type.includes('mouse') ? event.pageX : event.touches[0].clientX;
    }

    function dragStart(event) {
        isDragging = true;
        carousel.classList.add('dragging'); // 按住時變成抓緊的拳頭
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
        carousel.classList.remove('dragging'); // 放開時恢復手掌
        
        const movedBy = currentTranslate - prevTranslate;
        track.style.transition = 'transform 0.3s ease-out'; // 放開時恢復滑動動畫

        if (movedBy < -50) {
            currentIndex += 1; 
        } else if (movedBy > 50) {
            currentIndex -= 1; 
        }

        if (currentIndex >= slides.length) {
            currentIndex = 0; 
        } else if (currentIndex < 0) {
            currentIndex = slides.length - 1; 
        }

        updateCarouselPosition();
    }

    function updateCarouselPosition() {
        const slideWidth = carousel.clientWidth; 
        currentTranslate = currentIndex * -slideWidth;
        prevTranslate = currentTranslate;
        track.style.transform = `translateX(${currentTranslate}px)`;

        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === currentIndex);
        });
    }

    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            currentIndex = index;
            updateCarouselPosition();
        });
    });

    window.addEventListener('resize', updateCarouselPosition);
}

// ==========================================
// 7. 滾動進場動畫 (Scroll Reveal)
// ==========================================
function initScrollReveal() {
    const elementsToReveal = document.querySelectorAll('.branch-card, .room-section-header, .carousel-3d-container, .room-bottom-links');
    
    elementsToReveal.forEach(el => {
        el.classList.add('reveal');
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.15 });

    elementsToReveal.forEach(el => observer.observe(el));
}

// ==========================================
// 8. 詳情頁專屬邏輯
// ==========================================
function initDetailPage(allRooms) {
    const urlParams = new URLSearchParams(window.location.search);
    const hallIdParam = urlParams.get('hall');
    const roomIdParam = urlParams.get('room');

    let currentHallRooms = [];
    let activeRoom = null;

    if (roomIdParam) {
        activeRoom = allRooms.find(r => r.id == roomIdParam);
        if (activeRoom) {
            currentHallRooms = allRooms.filter(r => r.hall_name === activeRoom.hall_name);
        }
    } else if (hallIdParam) {
        const targetHallName = ['一館', '二館'][hallIdParam - 1]; 
        currentHallRooms = allRooms.filter(r => r.hall_name === targetHallName);
        if (currentHallRooms.length > 0) activeRoom = currentHallRooms[0];
    }

    if (!activeRoom && allRooms.length > 0) {
        currentHallRooms = allRooms.filter(r => r.hall_name === '一館');
        activeRoom = currentHallRooms.length > 0 ? currentHallRooms[0] : allRooms[0];
    }

    if (!activeRoom) return; 

    const titleEl = document.getElementById('detail-branch-title');
    const rightListEl = document.getElementById('detail-room-list');

    titleEl.innerText = activeRoom.hall_name;

    function renderRightList() {
        rightListEl.innerHTML = '';
        currentHallRooms.forEach(room => {
            const isActive = room.id === activeRoom.id ? 'active' : '';
            const card = document.createElement('div');
            card.className = `vertical-room-card ${isActive}`;
            card.innerHTML = `
                <img src="${room.image_url}" alt="${room.name}">
                <div class="vertical-room-overlay">${room.name}</div>
            `;
            card.onclick = () => {
                activeRoom = room;
                renderRightList(); 
                updateLeftContent();
            };
            rightListEl.appendChild(card);
        });
    }

    let detailImgIndex = 0;
    const mainImgEl = document.getElementById('detail-main-img');
    const nameEl = document.getElementById('detail-room-name');
    const descEl = document.getElementById('detail-room-desc');

    function updateLeftContent() {
        detailImgIndex = 0; 
        nameEl.innerText = activeRoom.name;
        descEl.innerText = activeRoom.desc;
        changeDetailImage();
    }

    function changeDetailImage() {
        mainImgEl.style.opacity = 0;
        setTimeout(() => {
            if(activeRoom.images && activeRoom.images.length > 0) {
                 mainImgEl.src = activeRoom.images[detailImgIndex];
            } else {
                 mainImgEl.src = activeRoom.image_url; 
            }
            mainImgEl.style.opacity = 1;
        }, 150);
    }

    document.getElementById('detail-prev').onclick = () => {
        if(!activeRoom.images) return;
        detailImgIndex = (detailImgIndex - 1 + activeRoom.images.length) % activeRoom.images.length;
        changeDetailImage();
    };
    document.getElementById('detail-next').onclick = () => {
        if(!activeRoom.images) return;
        detailImgIndex = (detailImgIndex + 1) % activeRoom.images.length;
        changeDetailImage();
    };

    renderRightList();
    updateLeftContent();
}