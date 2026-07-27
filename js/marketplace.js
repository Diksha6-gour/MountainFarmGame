// ============================================
// MARKETPLACE SYSTEM
// ============================================

// Load currency, preferring main farm game state if available so
// coins stay consistent between farms and the marketplace.
function loadCurrency() {
    let coins; let gems; let diamonds;
    try {
        if (window.farmBase && window.farmBase.gameState) {
            const res = window.farmBase.gameState.resources || {};
            coins = Math.round(res.coins || 0);
            gems = Math.round(res.gems || 0);
            diamonds = Math.round(res.diamonds || 0);
        }
    } catch (e) {}
    if (coins === undefined) {
        coins = parseInt(localStorage.getItem('farmCoins') || '1000', 10);
    }
    if (gems === undefined) {
        gems = parseInt(localStorage.getItem('farmGems') || '50', 10);
    }
    if (diamonds === undefined) {
        diamonds = parseInt(localStorage.getItem('farmDiamonds') || '25', 10);
    }

    const coinsEl = document.getElementById('coins-display');
    const gemsEl = document.getElementById('gems-display');
    const diamondsEl = document.getElementById('diamonds-display');
    if (coinsEl) {
        coinsEl.textContent = coins;
        bumpWalletIfChanged(coinsEl, 'coins', coins);
    }
    if (gemsEl) {
        gemsEl.textContent = gems;
        bumpWalletIfChanged(gemsEl, 'gems', gems);
    }
    if (diamondsEl) {
        diamondsEl.textContent = diamonds;
        bumpWalletIfChanged(diamondsEl, 'diamonds', diamonds);
    }

    return { coins, gems, diamonds };
}

// Save currency back to main game state and localStorage
function saveCurrency(coins, gems, diamonds) {
    try {
        if (window.farmBase && window.farmBase.gameState) {
            window.farmBase.gameState.resources.coins = Math.max(0, Math.round(coins));
            window.farmBase.gameState.resources.gems = Math.max(0, Math.round(gems));
            window.farmBase.gameState.resources.diamonds = Math.max(0, Math.round(diamonds));
            window.farmBase.saveGameState && window.farmBase.saveGameState();
        }
    } catch (e) {}
    localStorage.setItem('farmCoins', coins);
    localStorage.setItem('farmGems', gems);
    localStorage.setItem('farmDiamonds', diamonds);

    const coinsEl = document.getElementById('coins-display');
    const gemsEl = document.getElementById('gems-display');
    const diamondsEl = document.getElementById('diamonds-display');
    if (coinsEl) {
        coinsEl.textContent = coins;
        bumpWalletIfChanged(coinsEl, 'coins', coins);
    }
    if (gemsEl) {
        gemsEl.textContent = gems;
        bumpWalletIfChanged(gemsEl, 'gems', gems);
    }
    if (diamondsEl) {
        diamondsEl.textContent = diamonds;
        bumpWalletIfChanged(diamondsEl, 'diamonds', diamonds);
    }
}

function resolveSeedCropFromItemId(itemId) {
    const legacyAlias = {
        'hill_capsicum-seeds': 'capsicum',
        'mountain_peach-seeds': 'peach',
        'mountain_peas-seeds': 'green_peas'
    };
    if (legacyAlias[itemId]) return legacyAlias[itemId];
    if (!itemId || !itemId.endsWith('-seeds')) return null;
    return itemId.replace(/-seeds$/, '');
}

function syncTotalSeedsFromCropStock(gs) {
    const stock = gs.cropSeedStock || {};
    const total = Object.values(stock).reduce((sum, qty) => sum + Math.max(0, Math.round(qty || 0)), 0);
    gs.resources = gs.resources || {};
    gs.resources.seeds = total;
}

function addSeedPackToGameState(gs, cropId, qty) {
    if (!gs || !cropId || !qty) return;
    gs.cropSeedStock = gs.cropSeedStock || {};
    gs.cropSeedStock[cropId] = (gs.cropSeedStock[cropId] || 0) + Math.max(0, Math.round(qty));
    syncTotalSeedsFromCropStock(gs);
}

// Show category
function showCategory(category) {
    // Hide all sections
    document.querySelectorAll('.category-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove active from all tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(category + '-section').classList.add('active');
    
    // Activate selected tab
    document.querySelector(`[data-category="${category}"]`).classList.add('active');

    if (category === 'storage') {
        renderStorageHub();
    }
}

// Buy item
function buyItem(itemId, cost, currency) {
    const wallet = loadCurrency();
    
    let canAfford = false;
    let newCoins = wallet.coins;
    let newGems = wallet.gems;
    let newDiamonds = wallet.diamonds;
    
    // Check if player can afford
    if (currency === 'coins' && wallet.coins >= cost) {
        canAfford = true;
        newCoins -= cost;
    } else if (currency === 'gems' && wallet.gems >= cost) {
        canAfford = true;
        newGems -= cost;
    } else if (currency === 'diamonds' && wallet.diamonds >= cost) {
        canAfford = true;
        newDiamonds -= cost;
    }
    
    if (!canAfford) {
        showMarketplaceMessage(`Not enough ${currency}! You need ${cost} ${currency}.`, 'error');
        return;
    }
    
    // Save purchase and inventory
    saveCurrency(newCoins, newGems, newDiamonds);
    savePurchasedItem(itemId);

    // Apply the purchase directly to the main farm state (seeds, assets, upgrades)
    try {
        if (typeof applyPurchaseToGame === 'function') {
            applyPurchaseToGame(itemId);
        }
    } catch (e) {}

    showMarketplaceMessage(`Purchased ${getMarketplaceDisplayName(itemId)}! 🎉`, 'success');
    refreshMarketplacePanels();
}

// Bridge marketplace purchases into the shared farm game state
function applyPurchaseToGame(itemId) {
    if (!window.farmBase || !window.farmBase.gameState) return;
    const gs = window.farmBase.gameState;

    gs.resources = gs.resources || {};
    gs.sustainableAssets = gs.sustainableAssets || {};
    gs.capacities = gs.capacities || { silo: 100, barn: 100 };
    gs.practices = gs.practices || {};
    gs.globalAssetCounts = gs.globalAssetCounts || {};

    // Seed packs: add crop-specific seed stock used by planting.
    if (itemId.endsWith('-seeds')) {
        const gain = getSeedPackSize(itemId);
        const cropId = resolveSeedCropFromItemId(itemId);
        if (cropId) {
            if (window.farmBase && typeof window.farmBase.addCropSeeds === 'function') {
                window.farmBase.addCropSeeds(cropId, gain);
            } else {
                addSeedPackToGameState(gs, cropId, gain);
            }
            window.farmBase.showMessage('Received +' + gain + ' ' + getCropDisplayName(cropId) + ' seeds from marketplace purchase.', 'success');
        }
    }

    // Sustainable assets: increase available counts so tools reflect stock
    const assetMap = {
        'compost': 'compost',
        'compost-pit': 'compost',
        'rainwater': 'rainwater',
        'wind-turbine': 'wind',
        'biogas': 'biogas',
        'mulch': 'mulch',
        'drip-controller': 'drip',
        'drip-pipes': 'drip',
        'solar-pump-advanced': 'solar',
        'solar-pump': 'solar',
        'trees': 'trees'
    };
    if (assetMap[itemId]) {
        const key = assetMap[itemId];
        if (window.farmBase && typeof window.farmBase.addSustainableAssetStock === 'function') {
            window.farmBase.addSustainableAssetStock(key, 1);
        } else {
            gs.sustainableAssets = gs.sustainableAssets || {};
            gs.sustainableAssets[key] = (gs.sustainableAssets[key] || 0) + 1;
        }
        if (typeof window.farmBase.updateAssetBadges === 'function') {
            window.farmBase.updateAssetBadges();
        }
        window.farmBase.showMessage('Added 1 ' + formatItemName(key) + ' to your sustainable assets.', 'info');
    }

    // Fertilizer purchases influence farm practices so soils react to them.
    if (itemId === 'organic-compost' || itemId === 'vermicompost' || itemId === 'bio-fertilizer') {
        gs.practices.compost = true;
    }
    if (itemId === 'npk-fertilizer' || itemId === 'super-growth') {
        gs.practices.excessChemicalFertilizer = true;
    }
    if (itemId === 'super-growth') {
        gs.practices.smartAssistant = true;
    }

    // Marketplace tools become lightweight farm-wide flags or storage upgrades.
    if (itemId === 'premium-hoe') {
        gs.practices.soilPrepBoost = true;
    }
    if (itemId === 'auto-water') {
        gs.practices.autoWater = true;
    }
    if (itemId === 'power-shovel') {
        gs.practices.harvestBoost = true;
    }
    if (itemId === 'smart-assistant') {
        gs.practices.smartAssistant = true;
    }

    // Storage expansion tools
    if (itemId === 'storage-expansion') {
        gs.capacities = gs.capacities || { silo: 100, barn: 100 };
        gs.capacities.silo += 20;
        gs.capacities.barn += 20;
        window.farmBase.showMessage('Storage expanded: +20 silo and +20 barn capacity.', 'success');
    }

    window.farmBase.saveGameState && window.farmBase.saveGameState();
}

// Save purchased item to inventory
function savePurchasedItem(itemId) {
    let inventory = localStorage.getItem('farmInventory');
    inventory = inventory ? JSON.parse(inventory) : [];
    
    // Check if item already exists
    const existingItem = inventory.find(item => item.id === itemId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        inventory.push({
            id: itemId,
            quantity: 1,
            purchasedAt: new Date().toISOString()
        });
    }
    
    localStorage.setItem('farmInventory', JSON.stringify(inventory));
    
    // Purchase history is tracked here only. Actual gameplay storage uses
    // farmBase game state (inventory/silo/barn), not this local list.
}

// Add sustainable asset to barn
function addToBarn(assetId) {
    let storageData = localStorage.getItem('farmStorageData');
    storageData = storageData ? JSON.parse(storageData) : { barn: { assets: [] } };
    
    // Define asset details
    const assetDetails = {
        'rainwater': { name: 'Rain Harvesting', icon: 'assets/images/sustainable/badges/rainwater.png', benefit: '+25% water storage' },
        'wind-turbine': { name: 'Wind Turbine', icon: 'assets/images/sustainable/energy/wind-turbine.png', benefit: 'Free electricity' },
        'biogas': { name: 'Biogas Plant', icon: 'assets/images/sustainable/energy/biogas.png', benefit: 'Cooking gas + fertilizer' },
        'mulch': { name: 'Mulching System', icon: 'assets/images/sustainable/soil/mulch.png', benefit: '+10% soil moisture' },
        'drip-controller': { name: 'Drip Controller', icon: 'assets/images/sustainable/water/drip-controller.png', benefit: 'Auto irrigation' },
        'solar-pump-advanced': { name: 'Advanced Solar Pump', icon: 'assets/images/sustainable/energy/solar-pump.png', benefit: '-50% water cost' }
    };
    
    const asset = assetDetails[assetId];
    if (!asset) return;
    
    // Check if already exists
    const existing = storageData.barn.assets.find(a => a.id === assetId);
    if (!existing) {
        storageData.barn.assets.push({
            id: assetId,
            name: asset.name,
            icon: asset.icon,
            status: 'active',
            benefit: asset.benefit
        });
        
        storageData.barn.used = (storageData.barn.used || 0) + 1;
    } else {
        // Already installed, just mark as active
        existing.status = 'active';
    }
    
    localStorage.setItem('farmStorageData', JSON.stringify(storageData));
}

const CEREAL_CROPS = new Set([
    'rice',
    'wheat',
    'maize',
    'barley',
    'gram',
    'sorghum',
    'buckwheat',
    'terraced_rice',
    'hill_maize',
    'finger_millet',
    'mountain_peas',
    'green_peas'
]);

const MARKETPLACE_CROP_ITEMS = [
    { id: 'rice-seeds', cropId: 'rice', soilTag: 'Alluvial', badge: '💧 Water Lover', price: 60, currency: 'coins', seedGain: 20, tip: 'Rice likes steady water and calm fields.' },
    { id: 'maize-seeds', cropId: 'maize', soilTag: 'Alluvial / Plateau', badge: '🌾 Versatile', price: 45, currency: 'coins', seedGain: 20, tip: 'Maize grows well when water is steady.' },
    { id: 'wheat-seeds', cropId: 'wheat', soilTag: 'Alluvial / Plateau', badge: '🌤️ Cool Season', price: 50, currency: 'coins', seedGain: 20, tip: 'Wheat likes cool weather and gentle water.' },
    { id: 'potato-seeds', cropId: 'potato', soilTag: 'Mountain / Rocky', badge: '🥔 Stores Well', price: 40, currency: 'coins', seedGain: 20, tip: 'Potato does well in cool, loose soil.' },
    { id: 'tea-seeds', cropId: 'tea', soilTag: 'Hillside / Mountain', badge: '💎 Premium', price: 15, currency: 'diamonds', seedGain: 15, tip: 'Tea likes cool slopes, shade, and gentle care.' },
    { id: 'terraced_rice-seeds', cropId: 'terraced_rice', soilTag: 'Hillside', badge: '🪜 Terrace Crop', price: 55, currency: 'coins', seedGain: 20, tip: 'Terraced rice needs careful water control.' },
    { id: 'hill_maize-seeds', cropId: 'hill_maize', soilTag: 'Hillside', badge: '⛰️ Hill Crop', price: 50, currency: 'coins', seedGain: 20, tip: 'Hill maize grows best with steady moisture.' },
    { id: 'finger_millet-seeds', cropId: 'finger_millet', soilTag: 'Hillside / Plateau', badge: '🌾 Hardy', price: 42, currency: 'coins', seedGain: 20, tip: 'Finger millet is strong in drier, upland fields.' },
    { id: 'hill_ginger-seeds', cropId: 'hill_ginger', soilTag: 'Hillside / Mountain', badge: '🫚 Spicy Crop', price: 65, currency: 'coins', seedGain: 15, tip: 'Ginger likes rich soil and gentle shade.' },
    { id: 'cardamom-seeds', cropId: 'cardamom', soilTag: 'Hillside / Mountain', badge: '💎 Premium', price: 120, currency: 'diamonds', seedGain: 10, tip: 'Cardamom is a high-value crop for shaded terraces.' },
    { id: 'capsicum-seeds', cropId: 'capsicum', soilTag: 'Hillside', badge: '🫑 Tender Crop', price: 45, currency: 'coins', seedGain: 20, tip: 'Capsicum needs careful water and warm sunlight.' },
    { id: 'barley-seeds', cropId: 'barley', soilTag: 'Plateau', badge: '🌬️ Wind Tolerant', price: 40, currency: 'coins', seedGain: 20, tip: 'Barley can handle cool winds and drier soil.' },
    { id: 'gram-seeds', cropId: 'gram', soilTag: 'Plateau', badge: '🌱 Pulse Crop', price: 35, currency: 'coins', seedGain: 20, tip: 'Gram likes less water and lighter feeding.' },
    { id: 'sunflower-seeds', cropId: 'sunflower', soilTag: 'Plateau', badge: '🌻 Bright Crop', price: 55, currency: 'coins', seedGain: 20, tip: 'Sunflower needs light and steady nutrients.' },
    { id: 'cotton-seeds', cropId: 'cotton', soilTag: 'Plateau', badge: '💎 Premium Fiber', price: 70, currency: 'coins', seedGain: 20, tip: 'Cotton grows best with careful watering.' },
    { id: 'sorghum-seeds', cropId: 'sorghum', soilTag: 'Plateau', badge: '🌵 Dry Land', price: 38, currency: 'coins', seedGain: 20, tip: 'Sorghum is strong when water is limited.' },
    { id: 'buckwheat-seeds', cropId: 'buckwheat', soilTag: 'Mountain', badge: '🏔️ Hardy', price: 45, currency: 'coins', seedGain: 20, tip: 'Buckwheat handles cooler mountain slopes.' },
    { id: 'mountain_potato-seeds', cropId: 'mountain_potato', soilTag: 'Mountain', badge: '🥔 Cool Crop', price: 48, currency: 'coins', seedGain: 20, tip: 'Mountain potato likes cool soil and steady care.' },
    { id: 'mountain_apple-seeds', cropId: 'mountain_apple', soilTag: 'Mountain', badge: '💎 Premium', price: 140, currency: 'diamonds', seedGain: 10, tip: 'Apples need patience, altitude, and good airflow.' },
    { id: 'alpine_herbs-seeds', cropId: 'alpine_herbs', soilTag: 'Mountain', badge: '🌿 Specialty Crop', price: 95, currency: 'coins', seedGain: 15, tip: 'Herbs like mountain air and careful watering.' },
    { id: 'peach-seeds', cropId: 'peach', soilTag: 'Mountain', badge: '💎 Premium', price: 125, currency: 'diamonds', seedGain: 10, tip: 'Peach trees do best in sheltered mountain plots.' },
    { id: 'green_peas-seeds', cropId: 'green_peas', soilTag: 'Mountain', badge: '🌱 Protein Crop', price: 44, currency: 'coins', seedGain: 20, tip: 'Mountain peas like cool weather and support soil health.' }
];

const MARKETPLACE_TRACKED_CROPS = new Set([
    ...MARKETPLACE_CROP_ITEMS.map(item => item.cropId),
    // Legacy aliases from older saves
    'hill_capsicum',
    'mountain_peach',
    'mountain_peas'
]);

const MARKETPLACE_ASSET_ITEMS = [
    { id: 'compost', title: 'Compost Pile', icon: 'assets/images/sustainable/soil/compost-pit.png', badge: '🌱 Soil Builder', price: 15, currency: 'coins', assetKey: 'compost', description: 'Adds more compost stock for your plots.' },
    { id: 'mulch', title: 'Mulching System', icon: 'assets/images/sustainable/soil/mulch.png', badge: '💧 Moisture Saver', price: 100, currency: 'coins', assetKey: 'mulch', description: 'Helps soil keep water for longer.' },
    { id: 'drip-controller', title: 'Drip Controller', icon: 'assets/images/sustainable/water/drip-controller.png', badge: '💧 Water Saver', price: 200, currency: 'coins', assetKey: 'drip', description: 'Smart irrigation for careful watering.' },
    { id: 'rainwater', title: 'Rainwater Tank', icon: 'assets/images/sustainable/badges/rainwater.png', badge: '🌧️ Water Saver', price: 150, currency: 'coins', assetKey: 'rainwater', description: 'Stores extra water for dry spells.' },
    { id: 'solar-pump-advanced', title: 'Advanced Solar Pump', icon: 'assets/images/sustainable/energy/solar-pump.png', badge: '💎 Premium', price: 20, currency: 'diamonds', assetKey: 'solar', description: 'Uses clean energy to move water.' },
    { id: 'wind-turbine', title: 'Wind Turbine', icon: 'assets/images/sustainable/energy/wind-turbine.png', badge: '⚡ Energy', price: 300, currency: 'coins', assetKey: 'wind', description: 'Generates clean power for the farm.' },
    { id: 'biogas', title: 'Biogas Plant', icon: 'assets/images/sustainable/energy/biogas.png', badge: '♻️ Zero Waste', price: 250, currency: 'coins', assetKey: 'biogas', description: 'Turns waste into useful farm energy.' },
    { id: 'trees', title: 'Windbreak Trees', icon: 'assets/images/sustainable/energy/trees.png', badge: '🌳 Shelter', price: 10, currency: 'coins', assetKey: 'trees', description: 'Protects crops from strong winds.' }
];

const MARKETPLACE_FERTILIZER_ITEMS = [
    { id: 'organic-compost', title: 'Organic Compost', icon: 'assets/images/effects/fertilizer-effect.png', badge: '🌱 Soil Builder', price: 30, currency: 'coins', effect: 'Supports healthy, natural growth.' },
    { id: 'npk-fertilizer', title: 'NPK Fertilizer', icon: 'assets/images/effects/fertilizer-effect.png', badge: '🧪 Balanced Feed', price: 25, currency: 'coins', effect: 'Fast nutrients for quick growth.' },
    { id: 'vermicompost', title: 'Vermicompost', icon: 'assets/images/effects/fertilizer-effect.png', badge: '🪱 Bio Boost', price: 35, currency: 'coins', effect: 'Improves soil life and texture.' },
    { id: 'bio-fertilizer', title: 'Bio-Fertilizer', icon: 'assets/images/effects/fertilizer-effect.png', badge: '🧫 Microbe Power', price: 40, currency: 'coins', effect: 'Uses helpful microbes for crop growth.' },
    { id: 'super-growth', title: 'Super Growth Formula', icon: 'assets/images/effects/fertilizer-effect.png', badge: '💎 Premium', price: 10, currency: 'diamonds', effect: 'High impact boost for special cases.' }
];

const MARKETPLACE_TOOL_ITEMS = [
    { id: 'premium-hoe', title: 'Premium Hoe', icon: 'assets/images/tools/hoe.png', badge: '🔧 Faster Prep', price: 80, currency: 'coins', effect: 'Speeds up soil preparation.' },
    { id: 'auto-water', title: 'Auto Watering Can', icon: 'assets/images/tools/watering-can.png', badge: '💧 Water Aid', price: 120, currency: 'coins', effect: 'Makes watering easier to manage.' },
    { id: 'power-shovel', title: 'Power Shovel', icon: 'assets/images/tools/shovel.png', badge: '⛏️ Harvest Aid', price: 100, currency: 'coins', effect: 'Makes harvests feel stronger.' },
    { id: 'storage-expansion', title: 'Storage Expansion', icon: 'assets/images/buildings/storage-barn.png', badge: '📦 Silo + Barn', price: 250, currency: 'coins', effect: 'Adds more room in silo and barn.' },
    { id: 'smart-assistant', title: 'Smart Farm Assistant', icon: 'assets/images/buildings/market-stall.png', badge: '💎 Premium', price: 30, currency: 'diamonds', effect: 'Adds a clever helper to the farm.' }
];

const MARKETPLACE_ITEM_LOOKUP = Object.fromEntries([
    ...MARKETPLACE_CROP_ITEMS,
    ...MARKETPLACE_ASSET_ITEMS,
    ...MARKETPLACE_FERTILIZER_ITEMS,
    ...MARKETPLACE_TOOL_ITEMS
].map(item => [item.id, item]));

const MARKETPLACE_SEED_GAIN_MAP = Object.fromEntries(
    MARKETPLACE_CROP_ITEMS.map(item => [item.id, item.seedGain || 20])
);

function getSharedGameState() {
    return window.farmBase && window.farmBase.gameState ? window.farmBase.gameState : null;
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function showMarketplaceMessage(message, type = 'success') {
    if (window.farmBase && typeof window.farmBase.showMessage === 'function') {
        window.farmBase.showMessage(message, type);
        return;
    }
    if (window.notify && typeof window.notify[type] === 'function') {
        window.notify[type](message);
        return;
    }
    console.log(`[${type}] ${message}`);
}

function getCropDisplayName(cropId) {
    const config = window.GAME_CONFIG && window.GAME_CONFIG.CROPS ? window.GAME_CONFIG.CROPS[cropId] : null;
    return config && config.name ? config.name : formatItemName(cropId);
}

function getMarketplaceDisplayName(itemId) {
    const item = MARKETPLACE_ITEM_LOOKUP[itemId];
    if (item) {
        if (item.title) return item.title;
        if (item.name) return item.name;
        if (item.cropId) return `${getCropDisplayName(item.cropId)} Seeds`;
    }
    if (itemId.endsWith('-seeds')) {
        const cropId = itemId.replace(/-seeds$/, '');
        return `${getCropDisplayName(cropId)} Seeds`;
    }
    return formatItemName(itemId);
}

function getCropImagePath(cropId) {
    const alias = {
        barley: 'plateau-barley',
        gram: 'plateau-gram',
        sunflower: 'plateau-sunflower',
        cotton: 'plateau-cotton',
        sorghum: 'plateau-sorghum',
        buckwheat: 'mountain-buckwheat',
        capsicum: 'hill-capsicum',
        peach: 'mountain-peach',
        green_peas: 'mountain-peas'
    };
    const key = alias[cropId] || cropId;
    return `assets/images/crops/${key.replace(/_/g, '-')}-stage-4.png`;
}

function getCropProfile(cropId) {
    if (window.farmBase && typeof window.farmBase.getCropProfile === 'function') {
        return window.farmBase.getCropProfile(cropId) || {};
    }
    return {};
}

function getSeedPackSize(itemId) {
    return MARKETPLACE_SEED_GAIN_MAP[itemId] || 20;
}

function isCerealCrop(cropId) {
    return CEREAL_CROPS.has(cropId);
}

function getCropSellValue(cropId, storageKey) {
    const cfg = window.GAME_CONFIG && window.GAME_CONFIG.CROPS ? window.GAME_CONFIG.CROPS[cropId] : null;
    const baseValue = cfg && cfg.harvestValue ? cfg.harvestValue : 20;
    const multiplier = storageKey === 'barn' ? 1.05 : 0.95;
    return Math.max(1, Math.round(baseValue * multiplier));
}

function getInventorySellValue(cropId) {
    return getCropSellValue(cropId, isCerealCrop(cropId) ? 'silo' : 'barn');
}

function getDefaultStorageForCrop(cropId) {
    return isCerealCrop(cropId) ? 'silo' : 'barn';
}

function refreshMarketplacePanels() {
    loadCurrency();
    renderStorageHub();
    if (window.farmBase && typeof window.farmBase.updateAssetBadges === 'function') {
        window.farmBase.updateAssetBadges();
    }
}

function renderCatalogGrid(sectionId, items, renderer) {
    const section = document.getElementById(sectionId);
    if (!section) return;
    const grid = section.querySelector('.items-grid');
    if (!grid) return;
    grid.innerHTML = '';
    items.forEach(item => {
        grid.insertAdjacentHTML('beforeend', renderer(item));
    });
}

function renderMarketplaceCatalogs() {
    renderCatalogGrid('crops-section', MARKETPLACE_CROP_ITEMS, renderCropCard);
    renderCatalogGrid('sustainable-section', MARKETPLACE_ASSET_ITEMS, renderMarketplaceItemCard);
    renderCatalogGrid('fertilizers-section', MARKETPLACE_FERTILIZER_ITEMS, renderMarketplaceItemCard);
    renderCatalogGrid('tools-section', MARKETPLACE_TOOL_ITEMS, renderMarketplaceItemCard);
}

function renderCropCard(item) {
    const profile = getCropProfile(item.cropId);
    const config = window.GAME_CONFIG && window.GAME_CONFIG.CROPS ? window.GAME_CONFIG.CROPS[item.cropId] : null;
    const name = getCropDisplayName(item.cropId);
    const icon = getCropImagePath(item.cropId);
    const buttonText = item.currency === 'diamonds' ? 'Buy with Diamonds' : 'Buy';
    const priceLabel = item.currency === 'diamonds' ? `<span class="gem-icon-price">💎</span><span>${item.price}</span>` : `<img src="assets/images/ui/currency/coin.png" alt="Coins" class="currency-icon"><span>${item.price}</span>`;
    const premiumClass = item.currency === 'diamonds' ? ' premium' : '';
    const badges = [item.badge, item.soilTag ? `🌍 ${item.soilTag}` : '', config && config.soilCompatibility ? `🧭 ${config.soilCompatibility.join(', ')}` : ''].filter(Boolean);

    return `
        <div class="marketplace-item${premiumClass}">
            ${item.currency === 'diamonds' ? '<span class="premium-badge">💎 Premium</span>' : `<div class="mini-badge-pill">${escapeHtml(item.badge || '🌾 Crop')}</div>`}
            <img src="${icon}" alt="${escapeHtml(name)}" class="item-icon" onerror="this.onerror=null; this.src='assets/images/crops/rice-stage-4.png';">
            <h3>${escapeHtml(name)} Seeds</h3>
            <p class="item-description">${escapeHtml(item.tip || profile.waterHint || 'A soil-friendly seed pack.')}</p>
            <div class="crop-info">
                <div class="info-badge">${escapeHtml(badges[0] || '🌾 Crop')}</div>
                <div class="info-badge">💧 ${escapeHtml(profile.waterPreference || 'steady water')}</div>
                <div class="info-badge">⭐ ${escapeHtml(profile.difficulty || 'medium')}</div>
            </div>
            <p class="educational-tip">💡 ${escapeHtml(profile.fertilizerHint || item.tip || 'Use this seed pack on the matching soil.')}</p>
            <div class="item-price">
                ${priceLabel}
            </div>
            <button class="buy-btn${premiumClass}" onclick="buyItem('${item.id}', ${item.price}, '${item.currency}')">${escapeHtml(buttonText)}</button>
        </div>
    `;
}

function renderMarketplaceItemCard(item) {
    const priceLabel = item.currency === 'diamonds'
        ? `<span class="gem-icon-price">💎</span><span>${item.price}</span>`
        : `<img src="assets/images/ui/currency/coin.png" alt="Coins" class="currency-icon"><span>${item.price}</span>`;
    const premiumClass = item.currency === 'diamonds' ? ' premium' : '';
    return `
        <div class="marketplace-item${premiumClass}">
            ${item.currency === 'diamonds' ? '<span class="premium-badge">💎 Premium</span>' : `<div class="mini-badge-pill">${escapeHtml(item.badge || '🌱 Item')}</div>`}
            <img src="${escapeHtml(item.icon)}" alt="${escapeHtml(item.title)}" class="item-icon">
            <h3>${escapeHtml(item.title)}</h3>
            <p class="item-description">${escapeHtml(item.description || item.effect || 'Useful marketplace item.')}</p>
            <div class="crop-info">
                <div class="info-badge">${escapeHtml(item.badge || '🌱 Market Item')}</div>
                <div class="info-badge">${escapeHtml(item.effect || 'Game support item')}</div>
            </div>
            <div class="item-price">
                ${priceLabel}
            </div>
            <button class="buy-btn${premiumClass}" onclick="buyItem('${item.id}', ${item.price}, '${item.currency}')">${item.currency === 'diamonds' ? 'Buy with Diamonds' : 'Buy'}</button>
        </div>
    `;
}

function renderStorageHub() {
    const gs = getSharedGameState();
    const inventoryList = document.getElementById('inventory-list');
    const siloList = document.getElementById('silo-list');
    const barnList = document.getElementById('barn-list');
    const seedStockList = document.getElementById('seed-stock-list');
    const siloCap = document.getElementById('silo-cap');
    const barnCap = document.getElementById('barn-cap');

    if (!gs) return;

    gs.inventory = gs.inventory || {};
    gs.storage = gs.storage || { silo: {}, barn: {} };
    gs.capacities = gs.capacities || { silo: 100, barn: 100 };

    if (siloCap) {
        const used = Object.values(gs.storage.silo || {}).reduce((sum, qty) => sum + Math.max(0, Math.round(Number(qty) || 0)), 0);
        siloCap.textContent = `${used}/${gs.capacities.silo} kg`;
    }
    if (barnCap) {
        const used = Object.values(gs.storage.barn || {}).reduce((sum, qty) => sum + Math.max(0, Math.round(Number(qty) || 0)), 0);
        barnCap.textContent = `${used}/${gs.capacities.barn} kg`;
    }

    if (inventoryList) {
        const inventoryKeys = Object.keys(gs.inventory).filter(cropId => MARKETPLACE_TRACKED_CROPS.has(cropId) && (gs.inventory[cropId] || 0) > 0);
        inventoryList.innerHTML = '';
        if (inventoryKeys.length === 0) {
            inventoryList.innerHTML = '<div class="storage-row empty">No harvested produce yet.</div>';
        } else {
            inventoryKeys.forEach(cropId => {
                const qty = Math.max(0, Math.round(Number(gs.inventory[cropId]) || 0));
                if (!qty) return;
                const sellValue = getInventorySellValue(cropId);
                const storageKey = getDefaultStorageForCrop(cropId);
                const label = getCropDisplayName(cropId);
                inventoryList.insertAdjacentHTML('beforeend', `
                    <div class="storage-row">
                        <div class="storage-row-main">
                            <div class="storage-row-title">${escapeHtml(label)}</div>
                            <div class="storage-row-meta">${qty} kg • Sell value ₹${sellValue}/kg • Best stored in ${storageKey === 'silo' ? 'silo' : 'barn'}</div>
                        </div>
                        <div class="storage-actions">
                            <button class="buy-btn" onclick="storeInventoryCrop('${cropId}')">Store</button>
                            <button class="sell-btn" onclick="sellInventoryCrop('${cropId}')">Sell</button>
                        </div>
                    </div>
                `);
            });
        }
    }

    if (siloList) {
        const siloKeys = Object.keys(gs.storage.silo || {}).filter(cropId => MARKETPLACE_TRACKED_CROPS.has(cropId) && (gs.storage.silo[cropId] || 0) > 0);
        siloList.innerHTML = '';
        if (siloKeys.length === 0) {
            siloList.innerHTML = '<div class="storage-row empty">No crops in the silo.</div>';
        } else {
            siloKeys.forEach(cropId => {
                const qty = Math.max(0, Math.round(Number(gs.storage.silo[cropId]) || 0));
                if (!qty) return;
                const sellValue = getCropSellValue(cropId, 'silo');
                siloList.insertAdjacentHTML('beforeend', `
                    <div class="storage-row">
                        <div class="storage-row-main">
                            <div class="storage-row-title">${escapeHtml(getCropDisplayName(cropId))}</div>
                            <div class="storage-row-meta">${qty} kg • ₹${sellValue}/kg</div>
                        </div>
                        <div class="storage-actions">
                            <button class="sell-btn" onclick="sellStoredCrop('silo', '${cropId}')">Sell</button>
                        </div>
                    </div>
                `);
            });
        }
    }

    if (barnList) {
        const barnKeys = Object.keys(gs.storage.barn || {}).filter(cropId => MARKETPLACE_TRACKED_CROPS.has(cropId) && (gs.storage.barn[cropId] || 0) > 0);
        barnList.innerHTML = '';
        if (barnKeys.length === 0) {
            barnList.innerHTML = '<div class="storage-row empty">No items in the barn yet. Barn stores non-cereal produce; cereals are stored in silo.</div>';
        } else {
            barnKeys.forEach(cropId => {
                const qty = Math.max(0, Math.round(Number(gs.storage.barn[cropId]) || 0));
                if (!qty) return;
                const sellValue = getCropSellValue(cropId, 'barn');
                barnList.insertAdjacentHTML('beforeend', `
                    <div class="storage-row">
                        <div class="storage-row-main">
                            <div class="storage-row-title">${escapeHtml(getCropDisplayName(cropId))}</div>
                            <div class="storage-row-meta">${qty} kg • ₹${sellValue}/kg</div>
                        </div>
                        <div class="storage-actions">
                            <button class="sell-btn" onclick="sellStoredCrop('barn', '${cropId}')">Sell</button>
                        </div>
                    </div>
                `);
            });
        }
    }

    if (seedStockList) {
        const cropSeedStock = gs.cropSeedStock || {};
        const rows = Object.keys(cropSeedStock)
            .filter(cropId => MARKETPLACE_TRACKED_CROPS.has(cropId))
            .map(cropId => ({ cropId, qty: Math.max(0, Math.round(cropSeedStock[cropId] || 0)) }))
            .filter(row => row.qty > 0)
            .sort((a, b) => b.qty - a.qty)
            .slice(0, 10);

        seedStockList.innerHTML = '';
        if (rows.length === 0) {
            seedStockList.innerHTML = '<div class="storage-row empty">No seeds in stock. Buy seed packs to plant.</div>';
        } else {
            rows.forEach(row => {
                seedStockList.insertAdjacentHTML('beforeend', `
                    <div class="storage-row">
                        <div class="storage-row-main">
                            <div class="storage-row-title">${escapeHtml(getCropDisplayName(row.cropId))}</div>
                            <div class="storage-row-meta">${row.qty} seeds available for planting</div>
                        </div>
                    </div>
                `);
            });
        }
    }
}

function storeInventoryCrop(cropId) {
    const gs = getSharedGameState();
    if (!gs || !cropId) return false;
    if (!MARKETPLACE_TRACKED_CROPS.has(cropId)) return false;

    gs.inventory = gs.inventory || {};
    const qty = gs.inventory[cropId] || 0;
    if (qty <= 0) {
        showMarketplaceMessage('No stock available to store.', 'warning');
        return false;
    }

    const storageKey = getDefaultStorageForCrop(cropId);
    gs.storage = gs.storage || { silo: {}, barn: {} };
    gs.capacities = gs.capacities || { silo: 100, barn: 100 };

    const currentUsed = Object.values(gs.storage[storageKey] || {}).reduce((sum, value) => sum + (value || 0), 0);
    const capacity = gs.capacities[storageKey] || 100;
    const freeSpace = Math.max(0, capacity - currentUsed);
    if (freeSpace <= 0) {
        showMarketplaceMessage(`${storageKey === 'silo' ? 'Silo' : 'Barn'} is full.`, 'warning');
        return false;
    }

    const moved = Math.min(qty, freeSpace);
    gs.inventory[cropId] = qty - moved;
    if (gs.inventory[cropId] <= 0) delete gs.inventory[cropId];
    gs.storage[storageKey][cropId] = (gs.storage[storageKey][cropId] || 0) + moved;
    window.farmBase.saveGameState && window.farmBase.saveGameState();
    showMarketplaceMessage(`Stored ${moved} kg of ${getCropDisplayName(cropId)} in the ${storageKey}.`, 'success');
    refreshMarketplacePanels();
    return true;
}

function sellInventoryCrop(cropId) {
    const gs = getSharedGameState();
    if (!gs || !cropId) return false;
    if (!MARKETPLACE_TRACKED_CROPS.has(cropId)) return false;

    gs.inventory = gs.inventory || {};
    const qty = gs.inventory[cropId] || 0;
    if (qty <= 0) {
        showMarketplaceMessage('Nothing to sell for that crop.', 'warning');
        return false;
    }

    const earnings = getInventorySellValue(cropId) * qty;
    gs.inventory[cropId] = 0;
    delete gs.inventory[cropId];
    gs.resources = gs.resources || {};
    gs.resources.coins = Math.round((gs.resources.coins || 0) + earnings);
    window.farmBase.saveGameState && window.farmBase.saveGameState();
    showMarketplaceMessage(`Sold ${qty} kg of ${getCropDisplayName(cropId)} for ₹${earnings}.`, 'success');
    refreshMarketplacePanels();
    return true;
}

function sellStoredCrop(storageKey, cropId) {
    const gs = getSharedGameState();
    if (!gs || !storageKey || !cropId) return false;
    if (!MARKETPLACE_TRACKED_CROPS.has(cropId)) return false;

    gs.storage = gs.storage || { silo: {}, barn: {} };
    const currentQty = (gs.storage[storageKey] && gs.storage[storageKey][cropId]) || 0;
    if (currentQty <= 0) {
        showMarketplaceMessage('No stored stock found.', 'warning');
        return false;
    }

    const earnings = getCropSellValue(cropId, storageKey) * currentQty;
    gs.storage[storageKey][cropId] = 0;
    delete gs.storage[storageKey][cropId];
    gs.resources = gs.resources || {};
    gs.resources.coins = Math.round((gs.resources.coins || 0) + earnings);
    window.farmBase.saveGameState && window.farmBase.saveGameState();
    showMarketplaceMessage(`Sold ${currentQty} kg of ${getCropDisplayName(cropId)} from the ${storageKey} for ₹${earnings}.`, 'success');
    refreshMarketplacePanels();
    return true;
}

function sellStoredStorage(storageKey) {
    const gs = getSharedGameState();
    if (!gs || !storageKey) return 0;
    gs.storage = gs.storage || { silo: {}, barn: {} };
    const crops = Object.keys(gs.storage[storageKey] || {}).filter(cropId => MARKETPLACE_TRACKED_CROPS.has(cropId));
    if (crops.length === 0) {
        showMarketplaceMessage(`No stock in the ${storageKey}.`, 'info');
        return 0;
    }

    let total = 0;
    crops.forEach(cropId => {
        const qty = gs.storage[storageKey][cropId] || 0;
        if (!qty) return;
        total += getCropSellValue(cropId, storageKey) * qty;
        delete gs.storage[storageKey][cropId];
    });

    gs.resources = gs.resources || {};
    gs.resources.coins = Math.round((gs.resources.coins || 0) + total);
    window.farmBase.saveGameState && window.farmBase.saveGameState();
    showMarketplaceMessage(`Sold all ${storageKey} stock for ₹${total}.`, 'success');
    refreshMarketplacePanels();
    return total;
}

function storeAllCereals() {
    if (window.farmBase && typeof window.farmBase.storeAllCereals === 'function') {
        const moved = window.farmBase.storeAllCereals();
        refreshMarketplacePanels();
        return moved;
    }
    const gs = getSharedGameState();
    if (!gs) return 0;
    let moved = 0;
    Object.keys(gs.inventory || {}).forEach(cropId => {
        if (!isCerealCrop(cropId)) return;
        if (storeInventoryCrop(cropId)) moved += 1;
    });
    return moved;
}

function storeAllProduce() {
    if (window.farmBase && typeof window.farmBase.storeAllProduce === 'function') {
        const moved = window.farmBase.storeAllProduce();
        refreshMarketplacePanels();
        return moved;
    }
    const gs = getSharedGameState();
    if (!gs) return 0;
    let moved = 0;
    Object.keys(gs.inventory || {}).forEach(cropId => {
        if (isCerealCrop(cropId)) return;
        if (storeInventoryCrop(cropId)) moved += 1;
    });
    return moved;
}

function sellAllInventory() {
    if (window.farmBase && typeof window.farmBase.sellAllInventory === 'function') {
        const total = window.farmBase.sellAllInventory();
        refreshMarketplacePanels();
        return total;
    }
    const gs = getSharedGameState();
    if (!gs) return 0;
    let total = 0;
    Object.keys(gs.inventory || {}).forEach(cropId => {
        const qty = gs.inventory[cropId] || 0;
        if (!qty) return;
        total += getInventorySellValue(cropId) * qty;
        delete gs.inventory[cropId];
    });
    gs.resources = gs.resources || {};
    gs.resources.coins = Math.round((gs.resources.coins || 0) + total);
    window.farmBase.saveGameState && window.farmBase.saveGameState();
    refreshMarketplacePanels();
    return total;
}

function initializeMarketplace() {
    loadCurrency();
    renderMarketplaceCatalogs();
    renderStorageHub();
    showCategory('crops');
    setInterval(refreshMarketplacePanels, 1000);
}

// Format item name for display
function formatItemName(itemId) {
    return itemId
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

// Local wallet pop animation helper (mirrors farm-base resource-pop)
let _walletSnapshot = { coins: null, gems: null, diamonds: null };
function bumpWalletIfChanged(el, key, value) {
    if (!el) return;
    if (_walletSnapshot[key] === value) return;
    _walletSnapshot[key] = value;
    el.classList.remove('resource-pop');
    void el.offsetWidth;
    el.classList.add('resource-pop');
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeMarketplace();
});
