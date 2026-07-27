// Simple main page functionality for Mountain Farm Game

document.addEventListener('DOMContentLoaded', function() {
    console.log('Mountain Farm Game - Main Page Loaded');
    
    // Load currency from localStorage
    loadMainPageCurrency();
    renderMarketPricePanel();
    
    // Keep soil overlay aligned to the actual displayed image area
    alignSoilOverlayToImage();
    window.addEventListener('resize', alignSoilOverlayToImage);
    window.addEventListener('orientationchange', alignSoilOverlayToImage);
    const img = document.getElementById('mountain-img');
    if (img) {
        if (img.complete) {
            alignSoilOverlayToImage();
        } else {
            img.addEventListener('load', alignSoilOverlayToImage);
        }
    }
    // Community Forum button navigation
    const forumBtn = document.getElementById('community-forum-btn');
    if (forumBtn) {
        forumBtn.addEventListener('click', function() {
            window.location.href = 'community-forum.html';
        });
    }
    // Handle clickable soil regions
    setupSoilRegions();
    
    // Setup sidebar interactions
    setupSidebarInteractions();
    
    // Initialize sustainability meters
    initializeSustainabilityMeters();

    // Keep sidebar snapshots fresh while the player stays on home.
    setInterval(() => {
        loadMainPageCurrency();
        renderMarketPricePanel();
    }, 2500);
});

function loadFarmSnapshot() {
    try {
        const saved = localStorage.getItem('farmGameState');
        return saved ? JSON.parse(saved) : null;
    } catch (e) {
        return null;
    }
}

function formatCropName(cropId) {
    return String(cropId || '')
        .replace(/_/g, ' ')
        .replace(/\b\w/g, c => c.toUpperCase());
}

function renderSeedLedger() {
    const list = document.getElementById('seed-stock-list');
    if (!list) return;
    const snap = loadFarmSnapshot();
    const stock = (snap && snap.cropSeedStock) ? snap.cropSeedStock : null;

    list.innerHTML = '';
    if (!stock) {
        list.innerHTML = '<div class="seed-stock-item"><span>Open a farm page once to initialize seed data.</span><strong>--</strong></div>';
        return;
    }

    const rows = Object.keys(stock)
        .map(cropId => ({ cropId, qty: Math.max(0, Math.round(stock[cropId] || 0)) }))
        .filter(row => row.qty > 0)
        .sort((a, b) => b.qty - a.qty)
        .slice(0, 8);

    if (rows.length === 0) {
        list.innerHTML = '<div class="seed-stock-item"><span>No seeds in stock</span><strong>0</strong></div>';
        return;
    }

    rows.forEach(row => {
        const item = document.createElement('div');
        item.className = 'seed-stock-item';
        item.innerHTML = `<span>${formatCropName(row.cropId)}</span><strong>${row.qty}</strong>`;
        list.appendChild(item);
    });
}

function renderMarketPricePanel() {
    const wrap = document.getElementById('market-price-list');
    if (!wrap) return;

    const snap = loadFarmSnapshot();
    const priceMap = (snap && snap.priceMap) ? snap.priceMap : null;
    if (!priceMap || Object.keys(priceMap).length === 0) return;

    const rows = Object.keys(priceMap)
        .map(cropId => ({ cropId, price: Math.max(1, Math.round(priceMap[cropId] || 0)) }))
        .sort((a, b) => b.price - a.price)
        .slice(0, 3);

    if (rows.length === 0) return;

    wrap.innerHTML = '';
    rows.forEach((row, index) => {
        const trend = index === 0 ? 'up' : (index === rows.length - 1 ? 'down' : 'stable');
        const trendIcon = trend === 'up' ? 'UP' : (trend === 'down' ? 'DOWN' : 'STABLE');
        const el = document.createElement('div');
        el.className = 'market-item';
        el.innerHTML = `
            <span class="crop-name">${formatCropName(row.cropId)}</span>
            <span class="crop-price">₹${row.price}/kg</span>
            <span class="price-trend ${trend}">${trendIcon}</span>
        `;
        wrap.appendChild(el);
    });
}

// Load currency from localStorage
function loadMainPageCurrency() {
    const coins = localStorage.getItem('farmCoins') || 1000;
    const gems = localStorage.getItem('farmGems') || 50;
    const diamonds = localStorage.getItem('farmDiamonds') || 25;
    
    const coinsElement = document.getElementById('coins');
    const gemsElement = document.getElementById('gems');
    const diamondsElement = document.getElementById('diamonds');
    
    if (coinsElement) coinsElement.textContent = coins;
    if (gemsElement) gemsElement.textContent = gems;
    if (diamondsElement) diamondsElement.textContent = diamonds;
}

function setupSidebarInteractions() {
    // AI Mentor get advice button
    const getAdviceBtn = document.querySelector('.get-advice-btn');
    if (getAdviceBtn) {
        const tipTextEl = document.querySelector('.tip-text');
        const tips = [
            "Rotate cereals with pulses or oilseeds every 2–3 years to keep soil disease and pests low.",
            "Add 1–2 tonnes of well-decomposed farmyard manure per acre before sowing to improve soil.",
            "On sloping land, make contour bunds or terraces so rainwater soaks in instead of washing soil away.",
            "Irrigate in the early morning or late evening to reduce evaporation losses on hot days.",
            "Do not sow all land with one crop – keep at least one portion under pulses or fodder for safety.",
            "Most field crops grow best when soil pH is around 6.0–7.5; get a soil test done every 3 years.",
            "Use drip or sprinkler where possible – farmers often save 30–50% water compared to flood irrigation.",
            "Keep a simple notebook of dates: sowing, fertilizer, spray and irrigation – this helps plan next season better."
        ];

        getAdviceBtn.addEventListener('click', function() {
            if (!tipTextEl) return;

            let newTip = tipTextEl.textContent || '';
            if (tips.length > 1) {
                while (newTip === tipTextEl.textContent) {
                    newTip = tips[Math.floor(Math.random() * tips.length)];
                }
            } else {
                newTip = tips[0] || '';
            }

            tipTextEl.classList.remove('fade-in');
            tipTextEl.classList.add('fade-out');

            setTimeout(() => {
                tipTextEl.textContent = newTip;
                tipTextEl.classList.remove('fade-out');
                tipTextEl.classList.add('fade-in');
            }, 220);
        });
    }

    // Government schemes expandable items
    const schemeItems = document.querySelectorAll('.scheme-item.clickable');
    schemeItems.forEach(item => {
        item.addEventListener('click', function() {
            const details = this.querySelector('p');
            const icon = this.querySelector('.expand-icon');
            
            if (details.style.display === 'none' || details.style.display === '') {
                details.style.display = 'block';
                icon.textContent = '−';
                this.style.background = 'rgba(255, 255, 255, 0.15)';
            } else {
                details.style.display = 'none';
                icon.textContent = '+';
                this.style.background = 'rgba(255, 255, 255, 0.05)';
            }
        });
        
        // Initialize in collapsed state
        const details = item.querySelector('p');
        const icon = item.querySelector('.expand-icon');
        if (details && icon) {
            details.style.display = 'none';
            icon.textContent = '+';
        }
    });

    // News items expandable – use in-game notification instead of alerts
    const newsItems = document.querySelectorAll('.news-item.clickable');
    newsItems.forEach(item => {
        item.addEventListener('click', function() {
            const title = this.querySelector('h4') ? this.querySelector('h4').textContent : 'Farm news';
            if (window.notify) {
                window.notify.info(`${title} – detailed article view coming soon.`);
            }
        });
    });

    // Home farming news ticker (if present)
    const newsTextEl = document.querySelector('.news-ticker-text');
    if (newsTextEl) {
        const headlines = [
            'Monsoon tips: stagger sowing dates to spread risk.',
            'Use drip irrigation to save up to 60% water.',
            'Government MSP updates: check wheat and paddy rates.',
            'Intercropping pulses can naturally fix nitrogen in soil.',
            'Store grains only in dry, aerated silos to avoid spoilage.',
            'Mulching keeps soil cool and reduces evaporation on hot days.',
            'Organic matter in alluvial soils boosts water-holding capacity.',
            'Rotate crops to break pest cycles and protect yields.',
            'Use certified seeds from trusted sources for better germination.',
            'Check today’s mandi prices before selling your harvest.'
        ];

        let currentIndex = 0;

        const setHeadline = (index) => {
            newsTextEl.textContent = headlines[index];
        };

        setHeadline(currentIndex);

        const cycleHeadline = () => {
            newsTextEl.classList.remove('fade-in');
            newsTextEl.classList.add('fade-out');

            setTimeout(() => {
                currentIndex = (currentIndex + 1) % headlines.length;
                setHeadline(currentIndex);
                newsTextEl.classList.remove('fade-out');
                newsTextEl.classList.add('fade-in');
            }, 260);
        };

        setInterval(cycleHeadline, 9000);
    }
}

function initializeSustainabilityMeters() {
    // Set initial meter values (these would come from game data)
    const meters = [
        { id: 'soil-health', value: 75 },
        { id: 'organic-score', value: 60 },
        { id: 'water-conservation', value: 45 }
    ];

    meters.forEach(meter => {
        const fill = document.querySelector(`[data-meter="${meter.id}"] .meter-fill`);
        const value = document.querySelector(`[data-meter="${meter.id}"] .meter-value`);
        
        if (fill && value) {
            fill.style.width = meter.value + '%';
            value.textContent = meter.value + '%';
        }
    });

    // Groundwater level
    const groundwaterFill = document.querySelector('.meter-fill[style*="4169E1"]');
    if (groundwaterFill) {
        groundwaterFill.style.width = '68%';
    }
}

function setupSoilRegions() {
    const plateauRegion = document.getElementById('plateau-region');
    const hillsideRegion = document.getElementById('hillside-region');
    const mountainRegion = document.getElementById('mountain-region');
    const alluvialRegion = document.getElementById('alluvial-region');
    
    // Add click handlers for soil regions
    if (plateauRegion) {
        plateauRegion.addEventListener('click', function() {
            console.log('Clicked Plateau Soil Region');
            // Navigate to plateau farming page
            window.location.href = 'plateau-farm.html';
        });
        
        // Add hover text
        plateauRegion.title = 'Click to enter Plateau Soil Farming Area';
    }
    
    if (hillsideRegion) {
        hillsideRegion.addEventListener('click', function() {
            console.log('Clicked Hillside Soil Region');
            // Navigate to hillside farming page
            window.location.href = 'hillside-farm.html';
        });
        hillsideRegion.title = 'Click to enter Hillside Soil Farming Area';
    }
    
    if (mountainRegion) {
        mountainRegion.addEventListener('click', function() {
            console.log('Clicked Mountain Soil Region');
            // Navigate to mountain farming page
            window.location.href = 'mountain-farm.html';
        });
        
        // Add hover text
        mountainRegion.title = 'Click to enter Mountain Soil Farming Area';
    }

    if (alluvialRegion) {
        alluvialRegion.addEventListener('click', function() {
            console.log('Clicked Alluvial Soil Region');
            // Navigate to alluvial farming page
            window.location.href = 'alluvial-farm.html';
        });
        
        // Add hover text
        alluvialRegion.title = 'Click to enter Alluvial Soil Farming Area';
    }
}

// Ensures #soil-regions fits the actual displayed image box when object-fit: contain
function alignSoilOverlayToImage() {
    const wrap = document.getElementById('center-game');
    const img = document.getElementById('mountain-img');
    const overlay = document.getElementById('soil-regions');
    if (!wrap || !img || !overlay) return;

    const wrapRect = wrap.getBoundingClientRect();
    const naturalW = img.naturalWidth || 1;
    const naturalH = img.naturalHeight || 1;
    const wrapW = wrapRect.width;
    const wrapH = wrapRect.height;

    // Calculate fitted image size for object-fit: contain
    const scale = Math.min(wrapW / naturalW, wrapH / naturalH);
    const displayW = naturalW * scale;
    const displayH = naturalH * scale;

    // Centered inside wrapper
    const offsetLeft = (wrapW - displayW) / 2;
    const offsetTop = (wrapH - displayH) / 2;

    // Apply overlay box size/position via CSS variables
    overlay.style.left = offsetLeft + 'px';
    overlay.style.top = offsetTop + 'px';
    overlay.style.width = displayW + 'px';
    overlay.style.height = displayH + 'px';

    // Make overlay position absolute relative to wrapper
    overlay.style.position = 'absolute';
}