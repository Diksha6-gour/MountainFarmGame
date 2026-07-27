// Base farming functionality shared across all farm pages

// Game state
let gameState = {
    resources: {
        seeds: 1000,
        coins: 50,
        water: 95,
        gems: 0,
        diamonds: 0
    },
    // Crop-specific seed stock; planting consumes the selected crop's seeds.
    cropSeedStock: {},
    selectedTool: 'plant',
    selectedCrop: 'rice',
    plots: {},
    season: 'spring',
    day: 15,
    soilType: 'alluvial',
    // Dynamic farm parameters
    params: {
        soilHealth: 0.7,     // 0..1
        groundwater: 0.6,    // 0..1
        ph: 6.5,
        weather: 'normal'    // normal | drought | flood | hail
    },
    // Sustainable practices and fertilizer type
    practices: {
        mulching: false,
        dripIrrigation: false,
        compost: false,
        excessChemicalFertilizer: false
    },
    fertilizerType: 'natural', // natural | artificial
    // Inventory and price map
    inventory: {}, // { crop: qtyKg }
    priceMap: {},
    lastPriceMap: {}, // for price delta/news
    // Storage and capacities
    storage: {
        silo: {},   // cereals
        barn: {}    // produce and others
    },
    capacities: {
        silo: 100,
        barn: 100
    },
    // Rolling news feed (strings)
    news: [],
    // Limited sustainable assets inventory (placements available)
    sustainableAssets: {
        compost: 5,
        drip: 5,
        rainwater: 5,
        mulch: 5,
        solar: 5,
        wind: 5,
        biogas: 5,
        trees: 5
    },
    // Global counts of installed farm-wide assets (derived from plot placements)
    globalAssetCounts: {
        solar: 0,
        wind: 0,
        biogas: 0,
        trees: 0
    },
    // Soil-specific persistence so one soil does not overwrite another.
    soilProfiles: {}
};

// Economy and action costs (tweak freely)
const COSTS = {
    seeds: {
        rice: 1,
        wheat: 1,
        potato: 1,
        maize: 1,
        tea: 2,
        terraced_rice: 1,
        hill_maize: 1,
        finger_millet: 1,
        hill_ginger: 2,
        cardamom: 3,
        capsicum: 2,
        hill_capsicum: 2,
        barley: 1,
        gram: 1,
        sunflower: 2,
        cotton: 2,
        sorghum: 1,
        buckwheat: 1,
        mountain_potato: 1,
        mountain_apple: 2,
        alpine_herbs: 1,
        mountain_peach: 2,
        mountain_peas: 1,
        peach: 2,
        green_peas: 1
    },
    assets: { compost: 15, drip: 25, rainwater: 20, mulch: 5, solar: 60, wind: 80, biogas: 70, trees: 10 },
    fertilizer: { natural: 1, artificial: 2 }
};

const TRACKED_CROPS = Object.keys(COSTS.seeds);
const TRACKED_CROPS_SET = new Set(TRACKED_CROPS);

const QUICK_SEED_PACKS = {
    rice: { qty: 20, cost: 60, currency: 'coins' },
    maize: { qty: 20, cost: 45, currency: 'coins' },
    wheat: { qty: 20, cost: 50, currency: 'coins' },
    potato: { qty: 20, cost: 40, currency: 'coins' },
    tea: { qty: 15, cost: 15, currency: 'diamonds' },
    terraced_rice: { qty: 20, cost: 55, currency: 'coins' },
    hill_maize: { qty: 20, cost: 50, currency: 'coins' },
    finger_millet: { qty: 20, cost: 42, currency: 'coins' },
    hill_ginger: { qty: 15, cost: 65, currency: 'coins' },
    cardamom: { qty: 10, cost: 120, currency: 'diamonds' },
    capsicum: { qty: 20, cost: 45, currency: 'coins' },
    barley: { qty: 20, cost: 40, currency: 'coins' },
    gram: { qty: 20, cost: 35, currency: 'coins' },
    sunflower: { qty: 20, cost: 55, currency: 'coins' },
    cotton: { qty: 20, cost: 70, currency: 'coins' },
    sorghum: { qty: 20, cost: 38, currency: 'coins' },
    buckwheat: { qty: 20, cost: 45, currency: 'coins' },
    mountain_potato: { qty: 20, cost: 48, currency: 'coins' },
    mountain_apple: { qty: 10, cost: 140, currency: 'diamonds' },
    alpine_herbs: { qty: 15, cost: 95, currency: 'coins' },
    peach: { qty: 10, cost: 125, currency: 'diamonds' },
    green_peas: { qty: 20, cost: 44, currency: 'coins' }
};

const QUICK_ASSET_BUY = {
    compost: { cost: 15, currency: 'coins' },
    mulch: { cost: 100, currency: 'coins' },
    drip: { cost: 200, currency: 'coins' },
    rainwater: { cost: 150, currency: 'coins' },
    solar: { cost: 20, currency: 'diamonds' },
    wind: { cost: 300, currency: 'coins' },
    biogas: { cost: 250, currency: 'coins' },
    trees: { cost: 10, currency: 'coins' }
};

const SOIL_BASELINES = {
    alluvial: { water: 95, soilHealth: 0.70, groundwater: 0.75, ph: 6.5, weather: 'normal' },
    hillside: { water: 60, soilHealth: 0.68, groundwater: 0.60, ph: 6.2, weather: 'normal' },
    plateau: { water: 75, soilHealth: 0.75, groundwater: 0.65, ph: 6.8, weather: 'normal' },
    mountain: { water: 90, soilHealth: 0.62, groundwater: 0.75, ph: 6.0, weather: 'normal' }
};

function getSoilDefaults(soil) {
    const s = (soil || 'alluvial').toLowerCase();
    const d = SOIL_BASELINES[s] || SOIL_BASELINES.alluvial;
    return {
        water: d.water,
        params: {
            soilHealth: d.soilHealth,
            groundwater: d.groundwater,
            ph: d.ph,
            weather: d.weather
        }
    };
}

function ensureSoilProfile(soil) {
    const s = (soil || 'alluvial').toLowerCase();
    gameState.soilProfiles = gameState.soilProfiles || {};
    const defaults = getSoilDefaults(s);
    const existing = gameState.soilProfiles[s] || {};
    gameState.soilProfiles[s] = {
        water: typeof existing.water === 'number' ? existing.water : defaults.water,
        params: {
            soilHealth: typeof (existing.params && existing.params.soilHealth) === 'number' ? existing.params.soilHealth : defaults.params.soilHealth,
            groundwater: typeof (existing.params && existing.params.groundwater) === 'number' ? existing.params.groundwater : defaults.params.groundwater,
            ph: typeof (existing.params && existing.params.ph) === 'number' ? existing.params.ph : defaults.params.ph,
            weather: (existing.params && existing.params.weather) || defaults.params.weather
        }
    };
    return gameState.soilProfiles[s];
}

function syncCurrentSoilProfileFromState() {
    const s = (gameState.soilType || 'alluvial').toLowerCase();
    const profile = ensureSoilProfile(s);
    profile.water = typeof gameState.resources.water === 'number' ? gameState.resources.water : profile.water;
    profile.params = {
        soilHealth: typeof gameState.params.soilHealth === 'number' ? gameState.params.soilHealth : profile.params.soilHealth,
        groundwater: typeof gameState.params.groundwater === 'number' ? gameState.params.groundwater : profile.params.groundwater,
        ph: typeof gameState.params.ph === 'number' ? gameState.params.ph : profile.params.ph,
        weather: gameState.params.weather || profile.params.weather || 'normal'
    };
}

// Initialize base farm functionality
document.addEventListener('DOMContentLoaded', function() {
    console.log('Farm Base JS Loaded');
    
    // Setup common UI elements
    setupNavigationButtons();
    setupToolSelection();
    setupCropSelection();
    setupResourceDisplay();
    
    // Load saved game state if exists
    // Note: Specific farm pages may override tool/crop after this loads.
    loadGameState();

    // Normalize seed/inventory models before any UI draw.
    ensureCropSeedStock();
    sanitizeInventory();
    syncTotalSeedsFromCropStock();
    
    // Update displays
    // Dynamically adjust baseline resources and capacities based on installed assets and prior progress
    try {
        applyDynamicEconomy();
    } catch (e) { console.warn('Dynamic economy init failed', e); }
    updateResourceDisplay();
    ensureGuidedNextActionPanel();
    updateGuidedNextActionUI();
});

function setupNavigationButtons() {
    const backBtn = document.getElementById('back-btn');
    if (backBtn) {
        backBtn.addEventListener('click', function() {
            window.location.href = 'index.html';
        });
    }
}

function setupToolSelection() {
    const toolBtns = document.querySelectorAll('.tool-btn');
    toolBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active class from all tools
            toolBtns.forEach(b => b.classList.remove('active'));

            // Add active class to clicked tool
            this.classList.add('active');

            const raw = this.dataset.tool;
            // Map fertilizer buttons to the generic fertilizer tool, like alluvial
            if (raw === 'natural-fert') {
                setFertilizerType('natural');
                gameState.selectedTool = 'fertilizer';
            } else if (raw === 'nitrogen' || raw === 'phosphorus' || raw === 'potassium') {
                setFertilizerType('artificial');
                gameState.selectedTool = 'fertilizer';
            } else {
                gameState.selectedTool = raw;
            }

            console.log('Selected tool:', gameState.selectedTool, '(raw:', raw + ')');

            // Update cursor or visual feedback
            updateCursor();
        });
    });
}

function setupCropSelection() {
    const cropOptions = document.querySelectorAll('.crop-option, .crop-btn-sidebyside');
    cropOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Remove active class from all crops
            cropOptions.forEach(o => o.classList.remove('active'));

            // Add active class to clicked crop
            this.classList.add('active');

            // Update selected crop in shared game state
            gameState.selectedCrop = this.dataset.crop;
            console.log('Selected crop:', gameState.selectedCrop);
        });
    });
}

// Prefer the actively highlighted crop button in the UI; fall back to state
function getSelectedCropFromUI() {
    const active = document.querySelector('.crop-option.active, .crop-btn-sidebyside.active');
    if (active && active.dataset && active.dataset.crop) {
        return active.dataset.crop;
    }
    return gameState.selectedCrop;
}

function buildDefaultCropSeedStock() {
    const defaults = {};
    TRACKED_CROPS.forEach(crop => {
        const cost = COSTS.seeds[crop] || 1;
        if (cost >= 3) {
            defaults[crop] = 3;
        } else if (cost >= 2) {
            defaults[crop] = 5;
        } else {
            defaults[crop] = 8;
        }
    });
    return defaults;
}

function ensureCropSeedStock() {
    if (!gameState.cropSeedStock || typeof gameState.cropSeedStock !== 'object') {
        gameState.cropSeedStock = buildDefaultCropSeedStock();
    }
    TRACKED_CROPS.forEach(crop => {
        const current = gameState.cropSeedStock[crop];
        if (typeof current !== 'number' || current < 0) {
            gameState.cropSeedStock[crop] = (buildDefaultCropSeedStock()[crop] || 0);
        }
    });
    Object.keys(gameState.cropSeedStock).forEach(crop => {
        if (!TRACKED_CROPS_SET.has(crop)) {
            delete gameState.cropSeedStock[crop];
        }
    });
}

function syncTotalSeedsFromCropStock() {
    ensureCropSeedStock();
    const total = Object.values(gameState.cropSeedStock).reduce((sum, n) => sum + (Math.max(0, Math.round(n || 0))), 0);
    gameState.resources.seeds = total;
}

function sanitizeInventory() {
    gameState.inventory = gameState.inventory || {};
    Object.keys(gameState.inventory).forEach(key => {
        const qty = Number(gameState.inventory[key] || 0);
        if (!TRACKED_CROPS_SET.has(key) || qty <= 0) {
            delete gameState.inventory[key];
            return;
        }
        gameState.inventory[key] = Math.round(qty);
    });
}

function addCropSeeds(cropId, qty) {
    if (!cropId || !qty) return 0;
    ensureCropSeedStock();
    const add = Math.max(0, Math.round(qty));
    gameState.cropSeedStock[cropId] = (gameState.cropSeedStock[cropId] || 0) + add;
    syncTotalSeedsFromCropStock();
    saveGameState();
    updateResourceDisplay();
    return add;
}

function addSustainableAssetStock(assetKey, qty) {
    if (!assetKey || !qty) return 0;
    gameState.sustainableAssets = gameState.sustainableAssets || {};
    const add = Math.max(0, Math.round(qty));
    gameState.sustainableAssets[assetKey] = (gameState.sustainableAssets[assetKey] || 0) + add;
    saveGameState();
    updateAssetBadges();
    return add;
}

function getWalletAmount(currency) {
    if (currency === 'diamonds') return Math.round(gameState.resources.diamonds || 0);
    if (currency === 'gems') return Math.round(gameState.resources.gems || 0);
    return Math.round(gameState.resources.coins || 0);
}

function spendWallet(currency, amount) {
    const need = Math.max(0, Math.round(amount || 0));
    const have = getWalletAmount(currency);
    if (have < need) return false;
    if (currency === 'diamonds') gameState.resources.diamonds = have - need;
    else if (currency === 'gems') gameState.resources.gems = have - need;
    else gameState.resources.coins = have - need;
    return true;
}

const quickBuyArms = {};

function requireQuickBuyConfirmation(key, label, cost, currency) {
    const now = Date.now();
    const armedUntil = quickBuyArms[key] || 0;
    if (armedUntil > now) {
        delete quickBuyArms[key];
        return true;
    }
    quickBuyArms[key] = now + 5000;
    showMessage(`Need ${label}? Tap the same action again within 5s to buy for ${cost} ${currency}.`, 'info');
    return false;
}

function offerQuickSeedPurchase(cropId) {
    const offer = QUICK_SEED_PACKS[cropId] || { qty: 20, cost: 50, currency: 'coins' };
    const cropName = getCropProfile(cropId).name;
    const armKey = `seed:${cropId}`;
    if (!requireQuickBuyConfirmation(armKey, `${offer.qty} ${cropName} seeds`, offer.cost, offer.currency)) {
        return false;
    }
    if (!spendWallet(offer.currency, offer.cost)) {
        showMessage(`Not enough ${offer.currency} for ${cropName} seeds.`, 'error');
        return false;
    }
    addCropSeeds(cropId, offer.qty);
    saveGameState();
    updateResourceDisplay();
    showMessage(`Purchased ${offer.qty} ${cropName} seeds.`, 'success');
    return true;
}

function offerQuickAssetPurchase(assetKey) {
    const offer = QUICK_ASSET_BUY[assetKey];
    if (!offer) return false;
    const label = getAssetLabel(gameState.soilType, assetKey);
    const armKey = `asset:${assetKey}`;
    if (!requireQuickBuyConfirmation(armKey, `1 ${label}`, offer.cost, offer.currency)) {
        return false;
    }
    if (!spendWallet(offer.currency, offer.cost)) {
        showMessage(`Not enough ${offer.currency} to buy ${label}.`, 'error');
        return false;
    }
    addSustainableAssetStock(assetKey, 1);
    updateResourceDisplay();
    showMessage(`Purchased 1 ${label}.`, 'success');
    return true;
}

function setupResourceDisplay() {
    // Update resource displays periodically
    setInterval(updateResourceDisplay, 1000);
}

function updateResourceDisplay() {
    ensureCropSeedStock();
    syncTotalSeedsFromCropStock();
    const seedsCount = document.getElementById('seeds-count');
    const coinsCount = document.getElementById('coins-count');
    const waterCount = document.getElementById('water-count');
    const gemsCount = document.getElementById('gems-count');
    const diamondsCount = document.getElementById('diamonds-count');
    
    if (seedsCount) {
        const v = gameState.resources.seeds;
        seedsCount.textContent = v;
        bumpResourceIfChanged(seedsCount, 'seeds', v);
    }
    if (coinsCount) {
        const v = Math.round(gameState.resources.coins || 0);
        coinsCount.textContent = v;
        bumpResourceIfChanged(coinsCount, 'coins', v);
    }
    if (waterCount) {
        const v = gameState.resources.water;
        waterCount.textContent = v;
        bumpResourceIfChanged(waterCount, 'water', v);
    }
    if (gemsCount) {
        const v = Math.round(gameState.resources.gems || 0);
        gemsCount.textContent = v;
        bumpResourceIfChanged(gemsCount, 'gems', v);
    }
    if (diamondsCount) {
        const v = Math.round(gameState.resources.diamonds || 0);
        diamondsCount.textContent = v;
        bumpResourceIfChanged(diamondsCount, 'diamonds', v);
    }

    // Government support indicator when low on funds/resources
    const low = gameState.resources.coins < 20 || gameState.resources.seeds < 5 || gameState.resources.water < 10;
    // Backward-compat panel (older pages)
    const govPanel = document.getElementById('gov-support-panel');
    if (govPanel) {
        govPanel.style.display = low ? 'block' : 'none';
    }
    // New UI: highlight Govt tab when low
    const govTab = document.querySelector('.icon-tab[data-target="sec-gov"]');
    if (govTab) {
        if (low) govTab.classList.add('attention'); else govTab.classList.remove('attention');
    }

    // Update sustainable asset badges/buttons if present
    updateAssetBadges();

    // Keep marketplace wallet in sync so coins/gems match across pages
    try {
        localStorage.setItem('farmCoins', String(Math.round(gameState.resources.coins || 0)));
        localStorage.setItem('farmGems', String(Math.round(gameState.resources.gems || 0)));
        localStorage.setItem('farmDiamonds', String(Math.round(gameState.resources.diamonds || 0)));
    } catch (e) {}

    updateGuidedNextActionUI();
}

function getCurrentSoilPlotEntries() {
    const soil = (gameState.soilType || 'alluvial').toLowerCase();
    const prefix = soil + ':';
    return Object.keys(gameState.plots || {})
        .filter(k => k.indexOf(prefix) === 0)
        .map(k => ({ key: k, plot: gameState.plots[k] || {} }));
}

function getRowColFromPlotKey(k) {
    const tail = (k || '').split(':')[1] || '';
    const parts = tail.split('-');
    const row = parseInt(parts[0] || '0', 10);
    const col = parseInt(parts[1] || '0', 10);
    return { row, col };
}

function ensureGuidedNextActionPanel() {
    const rightSidebar = document.getElementById('right-sidebar');
    if (!rightSidebar) return;

    let panel = document.getElementById('guided-next-action-section');
    if (panel) return;

    panel = document.createElement('div');
    panel.id = 'guided-next-action-section';
    panel.className = 'sidebar-section';
    panel.innerHTML = [
        '<h3 class="section-title">🧭 WHAT TO DO NEXT</h3>',
        '<div id="guided-next-action-content">',
        '<div>1. Pick a crop from the left.</div>',
        '<div>2. Keep Plant tool active.</div>',
        '<div>3. Click any empty plot.</div>',
        '</div>'
    ].join('');

    const firstSection = rightSidebar.querySelector('.sidebar-section');
    if (firstSection && firstSection.parentNode === rightSidebar) {
        rightSidebar.insertBefore(panel, firstSection.nextSibling);
    } else {
        rightSidebar.prepend(panel);
    }
}

function updateGuidedNextActionUI() {
    const content = document.getElementById('guided-next-action-content');
    if (!content) return;

    const entries = getCurrentSoilPlotEntries();
    const growing = entries.find(e => e.plot && e.plot.crop && !e.plot.ready);
    const ready = entries.find(e => e.plot && e.plot.crop && e.plot.ready);
    const selectedCrop = getSelectedCropFromUI() || gameState.selectedCrop || 'rice';
    const cropName = getCropProfile(selectedCrop).name;

    if (!entries.some(e => e.plot && e.plot.crop)) {
        const beginnerMode = !localStorage.getItem('farmGuideSeen');
        if (beginnerMode) {
            localStorage.setItem('farmGuideSeen', '1');
        }
        content.innerHTML = [
            `<div><strong>Start here:</strong> Select <strong>${cropName}</strong> then Plant on an empty plot.</div>`,
            '<div>After planting: Water once, then add Compost or Mulch.</div>',
            '<div>If growth blocks, read the "NEXT STEPS FOR THIS PLOT" box and fix the red warning first.</div>'
        ].join('');
        return;
    }

    if (ready) {
        const rc = getRowColFromPlotKey(ready.key);
        content.innerHTML = [
            `<div><strong>Harvest now:</strong> Plot (${rc.row}, ${rc.col}) is ready.</div>`,
            '<div>Use Harvest tool and click that plot.</div>',
            '<div>After harvest, store or sell produce from marketplace Storage & Sales.</div>'
        ].join('');
        return;
    }

    if (growing) {
        const rc = getRowColFromPlotKey(growing.key);
        const gate = canAdvanceCropForCurrentConditions(growing.plot.crop, rc.row, rc.col);
        const cropLabel = getCropProfile(growing.plot.crop).name;

        if (!gate.ok) {
            content.innerHTML = [
                `<div><strong>${cropLabel}</strong> on plot (${rc.row}, ${rc.col}) is blocked.</div>`,
                `<div>Fix first: ${gate.message}</div>`,
                '<div>Then retry Water/Fertilizer/Asset on the same plot.</div>'
            ].join('');
            return;
        }

        content.innerHTML = [
            `<div><strong>${cropLabel}</strong> on plot (${rc.row}, ${rc.col}) can progress now.</div>`,
            '<div>Do one sustainable step: Water, Compost, Mulch, Drip, or Rainwater.</div>',
            '<div>Keep applying what the NEXT STEPS panel says until ready to harvest.</div>'
        ].join('');
        return;
    }

    content.innerHTML = [
        '<div>Select a crop and click an empty plot to continue.</div>',
        '<div>Use sustainable assets early to avoid blocked growth later.</div>'
    ].join('');
}

// Lightweight helper to add a pop animation when numeric resources change
let _lastResourceSnapshot = { seeds: null, coins: null, water: null, gems: null, diamonds: null };
function bumpResourceIfChanged(el, key, value) {
    if (!el) return;
    if (_lastResourceSnapshot[key] === value) return;
    _lastResourceSnapshot[key] = value;
    el.classList.remove('resource-pop');
    // Force reflow so the animation can restart
    void el.offsetWidth;
    el.classList.add('resource-pop');
}

function updateCursor() {
    const body = document.body;
    body.className = body.className.replace(/cursor-\w+/g, '');
    body.classList.add(`cursor-${gameState.selectedTool}`);
}

// Plot management functions
function getPlotKey(row, col) {
    const soil = (gameState.soilType || 'alluvial').toLowerCase();
    return `${soil}:${row}-${col}`;
}

function getPlotState(row, col) {
    const key = getPlotKey(row, col);
    const legacyKey = `${row}-${col}`;
    // Migrate old unscoped keys (from pre-soil-isolation saves) into current soil.
    if (!gameState.plots[key] && gameState.plots[legacyKey]) {
        gameState.plots[key] = gameState.plots[legacyKey];
        delete gameState.plots[legacyKey];
        saveGameState();
    }
    return gameState.plots[key] || {
        crop: null,
        stage: 0,
        plantedTime: null,
        watered: false,
        ready: false,
        assets: {}
    };
}

function setPlotState(row, col, state) {
    const key = getPlotKey(row, col);
    gameState.plots[key] = { ...getPlotState(row, col), ...state };
    saveGameState();
}

// Clear all plots for the current farm view (used by all soils)
function clearAllPlotsForCurrentPage() {
    const plots = document.querySelectorAll('.farming-plot');
    plots.forEach(plot => {
        const row = parseInt(plot.getAttribute('data-row') || '0', 10);
        const col = parseInt(plot.getAttribute('data-col') || '0', 10);
        if (!row || !col) return;

        setPlotState(row, col, {
            crop: null,
            stage: 0,
            plantedTime: null,
            watered: false,
            ready: false,
            assets: {},
            suitabilityPenalty: 1.0
        });

        plot.classList.remove('has-crop', 'stage-1', 'stage-2', 'stage-3', 'stage-4', 'ready-harvest', 'watered', 'ready-glow');
        plot.querySelectorAll('.crop-overlay, .asset-icon, .harvest-ready-icon, .water-effect-overlay, .growth-sparkle').forEach(el => el.remove());
    });

    // Reset shared parameters/resources for this soil
    resetParametersForCurrentSoil();

    // Let the page-specific visual updater re-sync if present
    try {
        if (window.farmBase && typeof window.farmBase.updatePlotVisuals === 'function') {
            window.farmBase.updatePlotVisuals();
        }
    } catch (e) {}

    showMessage('All plots and parameters on this farm were reset. Select a crop, then use Water and sustainable assets on the same tile to grow it.', 'info');
}

// Reset resources and parameter sliders to baseline values for the current soil
function resetParametersForCurrentSoil() {
    const soil = gameState.soilType || 'alluvial';

    // Do not reset coins or other currencies here – only water, soil parameters,
    // and sustainable asset inventory.
    if (soil === 'hillside') {
        gameState.resources.water = 60;
        gameState.params.soilHealth = 0.68;
        gameState.params.groundwater = 0.60;
        gameState.params.ph = 6.2;
    } else if (soil === 'mountain') {
        gameState.resources.water = 90;
        gameState.params.soilHealth = 0.62;
        gameState.params.groundwater = 0.75;
        gameState.params.ph = 6.0;
    } else if (soil === 'plateau') {
        gameState.resources.water = 75;
        gameState.params.soilHealth = 0.75;
        gameState.params.groundwater = 0.65;
        gameState.params.ph = 6.8;
    } else { // alluvial and any others
        gameState.resources.water = 95;
        gameState.params.soilHealth = 0.70;
        gameState.params.groundwater = 0.75;
        gameState.params.ph = 6.5;
    }

    gameState.params.weather = 'normal';
    if (gameState.practices) {
        gameState.practices.excessChemicalFertilizer = false;
    }

    // Restore sustainable asset inventory back to 5 units each so players
    // always restart a farm with a full basic toolkit after a reset.
    gameState.sustainableAssets = gameState.sustainableAssets || {};
    const assetDefaults = {
        compost: 5,
        drip: 5,
        rainwater: 5,
        mulch: 5,
        solar: 5,
        wind: 5,
        biogas: 5,
        trees: 5
    };
    Object.keys(assetDefaults).forEach(key => {
        gameState.sustainableAssets[key] = assetDefaults[key];
    });
    if (typeof updateAssetBadges === 'function') {
        updateAssetBadges();
    }

    saveGameState();
    updateResourceDisplay();
    updateParametersUI();
}

// Crop growth system
function plantCrop(row, col, cropType) {
    // Always trust the actively highlighted crop button first,
    // then fall back to an explicit argument or saved state.
    const effectiveCrop = getSelectedCropFromUI() || cropType || gameState.selectedCrop;
    if (!effectiveCrop) {
        showMessage('Select a crop first, then click a plot.', 'warning');
        return false;
    }
    ensureCropSeedStock();
    if ((gameState.cropSeedStock[effectiveCrop] || 0) <= 0) {
        const purchased = offerQuickSeedPurchase(effectiveCrop);
        if (!purchased || (gameState.cropSeedStock[effectiveCrop] || 0) <= 0) {
            return false;
        }
    }

    // Hard-mode: evaluate suitability before planting on every soil.
    if (typeof evaluateCropSuitability === 'function') {
        const evalRes = evaluateCropSuitability(effectiveCrop, row, col);
        if (!evalRes.allowed) {
            showMessage(evalRes.reasons && evalRes.reasons[0] ? evalRes.reasons[0] : 'Conditions unsuitable for ' + effectiveCrop + '.', 'error');
            return false;
        }
        // If marginal, warn player that yields will be reduced
        if (evalRes.penalty < 0.95) {
            const pct = Math.round((1 - evalRes.penalty) * 100);
            showMessage('Marginal conditions for ' + effectiveCrop + ' (≈ -' + pct + '% yield). Improve pH/water/soil.', 'warning');
        }
        // carry base penalty with the plot for harvest time
        setPlotState(row, col, { suitabilityPenalty: evalRes.penalty });
    }
    
    setPlotState(row, col, {
        crop: effectiveCrop,
        stage: 1,
        plantedTime: Date.now(),
        watered: false,
        ready: false,
        growthStepIndex: 0
    });
    
    gameState.cropSeedStock[effectiveCrop] = Math.max(0, (gameState.cropSeedStock[effectiveCrop] || 0) - 1);
    syncTotalSeedsFromCropStock();
    updateResourceDisplay();
    showMessage(`Planted ${effectiveCrop}!`, 'success');
    updateParametersForPlotAction(row, col, 'plant');
    updateParametersUI();
    return true;
}

function waterPlot(row, col) {
    if (gameState.resources.water <= 0) {
        showMessage('Not enough water!', 'error');
        return false;
    }
    
    const plotState = getPlotState(row, col);
    if (!plotState.crop) {
        showMessage('Plant something first!', 'warning');
        return false;
    }
    
    // Adaptive water cost based on plot assets (slightly cheaper to avoid frequent "not enough" states)
    let waterCost = 3;
    if (plotState.assets && plotState.assets.drip) waterCost = Math.max(2, waterCost - 3);
    if (plotState.assets && plotState.assets.rainwater) waterCost = Math.max(1, waterCost - 1);
    if (plotState.assets && plotState.assets.mulch) waterCost = Math.max(1, waterCost - 1);
    // Intersection hubs: if a hub is installed adjacent, apply a small extra reduction
    const hubEff = getIntersectionWaterEfficiency(row, col);
    waterCost = Math.max(1, Math.round(waterCost * (1 - hubEff)));
    if (gameState.resources.water < waterCost) {
        showMessage('Not enough water for this plot!', 'error');
        return false;
    }
    setPlotState(row, col, { watered: true });
    gameState.resources.water -= waterCost;
    updateResourceDisplay();
    showMessage('Plot watered!', 'success');
    updateParametersForPlotAction(row, col, 'water');
    updateParametersUI();
    return true;
}

function harvestCrop(row, col) {
    const plotState = getPlotState(row, col);
    if (!plotState.ready) {
        showMessage('Crop not ready yet!', 'warning');
        return false;
    }
    
    // Calculate harvest rewards
    const cropPrices = {
        rice: 35,
        maize: 28,
        wheat: 25,
        potato: 20
    };
    // Crop-specific yield bands for fair but differentiated difficulty.
    const yieldBands = {
        rice: [4, 8],
        terraced_rice: [4, 7],
        wheat: [4, 8],
        maize: [4, 7],
        hill_maize: [4, 7],
        barley: [4, 7],
        sorghum: [4, 7],
        finger_millet: [3, 6],
        gram: [3, 6],
        green_peas: [3, 6],
        mountain_peas: [3, 6],
        potato: [3, 7],
        mountain_potato: [3, 6],
        sunflower: [2, 5],
        cotton: [2, 5],
        tea: [1, 4],
        hill_ginger: [2, 5],
        cardamom: [1, 3],
        capsicum: [2, 5],
        hill_capsicum: [2, 5],
        buckwheat: [3, 6],
        mountain_apple: [2, 5],
        mountain_peach: [2, 5],
        peach: [2, 5],
        alpine_herbs: [1, 4]
    };
    const band = yieldBands[plotState.crop] || [3, 7];
    let baseYield = Math.floor(Math.random() * (band[1] - band[0] + 1)) + band[0];
    // Apply multipliers based on conditions and per-plot assets
    let mult = 1.0;
    const p = gameState.params || {};
    const assets = (plotState.assets) || {};
    // Soil health impact: narrower and harsher
    mult *= (0.85 + (p.soilHealth || 0.5) * 0.3); // soilHealth 0 => 1.0-ish, 1 => 1.15
    // pH impact: stricter; small bonus if near ideal, bigger penalty outside
    const ph = (p.ph || 6.5);
    if (ph >= 6.2 && ph <= 6.8) mult *= 1.06; else mult *= 0.86;
    // Weather adversity
    if (p.weather === 'drought' || p.weather === 'flood' || p.weather === 'hail') mult *= 0.85;
    // Assets: compost improves soil structure, +10%; drip improves water efficiency, +5%; rainwater minor +3%; mulch +4%
    if (assets.compost) mult *= 1.10;
    if (assets.drip) mult *= 1.05;
    if (assets.rainwater) mult *= 1.03;
    if (assets.mulch) mult *= 1.04;
    // Excess chemical fertilizer penalty (harder)
    if (gameState.practices && gameState.practices.excessChemicalFertilizer) mult *= 0.75;
    // Apply hard-mode suitability penalties: baseline from planting + dynamic at harvest
    const baseSuitPenalty = (plotState.suitabilityPenalty != null ? plotState.suitabilityPenalty : 1.0);
    const dynamicPenalty = (typeof computeHarvestPenalty === 'function') ? computeHarvestPenalty(plotState.crop, row, col) : 1.0;
    mult *= baseSuitPenalty * dynamicPenalty;

    // Premium crops can still reward good management so difficulty feels fair.
    const premiumCrop = ['tea', 'cardamom', 'cotton', 'mountain_apple'].includes(plotState.crop);
    const goodSustainableStack = (assets.compost || assets.mulch) && (assets.drip || assets.rainwater);
    if (premiumCrop && goodSustainableStack && !gameState.practices.excessChemicalFertilizer) {
        mult *= 1.08;
    }
    // Clamp multiplier (harder bounds)
    mult = clampRange(mult, 0.35, 1.4);
    const finalYield = Math.max(1, Math.round(baseYield * mult));
    // Use dynamic market price if available
    const price = (gameState.priceMap && gameState.priceMap[plotState.crop]) || cropPrices[plotState.crop] || 20;
    const earnings = Math.round(finalYield * price);
    
    gameState.resources.coins = Math.round((gameState.resources.coins || 0) + earnings);

    // Chance-based gem rewards for sustainable harvests
    try {
        const usedSustainable = assets.compost || assets.drip || assets.rainwater || assets.mulch || (gameState.globalAssetCounts && gameState.globalAssetCounts.trees > 0);
        const overusedChem = gameState.practices && gameState.practices.excessChemicalFertilizer;
        if (usedSustainable && !overusedChem) {
            const roll = Math.random();
            if (roll < 0.3) { // 30% chance to get 1–2 gems
                const bonus = roll < 0.1 ? 2 : 1;
                gameState.resources.gems = (gameState.resources.gems || 0) + bonus;
                showMessage('Sustainable harvest bonus: +' + bonus + ' 💎 gem' + (bonus>1?'s':'') + '!', 'success');
            }
        }
    } catch (e) {}

    // Diamonds are earned from high-skill premium harvests.
    try {
        const overusedChem = gameState.practices && gameState.practices.excessChemicalFertilizer;
        const premiumHarvest = ['tea', 'cardamom', 'cotton', 'mountain_apple', 'peach'].includes(plotState.crop);
        const strongConditions = (gameState.params.soilHealth || 0) >= 0.7 && (gameState.params.groundwater || 0) >= 0.5;
        if (premiumHarvest && goodSustainableStack && strongConditions && !overusedChem) {
            const diamondGain = Math.random() < 0.35 ? 1 : 0;
            if (diamondGain > 0) {
                gameState.resources.diamonds = Math.max(0, Math.round((gameState.resources.diamonds || 0) + diamondGain));
                showMessage('Premium eco-harvest reward: +' + diamondGain + ' diamond!', 'success');
            }
        }
    } catch (e) {}

    const harvestedAssetsSnapshot = { ...(plotState.assets || {}) };

    // Before clearing the plot, automatically remove any installed
    // sustainable assets and return them to inventory so players can
    // reuse them on other plots.
    try {
        const assetsOnPlot = (plotState.assets) || {};
        Object.keys(assetsOnPlot).forEach(key => {
            if (assetsOnPlot[key]) {
                // setPlotAsset handles updating sustainableAssets counts
                // and cleaning up per-plot asset flags.
                if (typeof setPlotAsset === 'function') {
                    setPlotAsset(row, col, key, false);
                }
            }
        });
    } catch (e) {}

    const nextRepeatStreak = (plotState.lastCrop === plotState.crop)
        ? ((plotState.repeatStreak || 1) + 1)
        : 1;
    const cropHistory = Array.isArray(plotState.cropHistory) ? plotState.cropHistory.slice(-4) : [];
    cropHistory.push(plotState.crop);

    // Reset plot crop/growth state (assets were already detached above)
    setPlotState(row, col, {
        crop: null,
        stage: 0,
        plantedTime: null,
        watered: false,
        ready: false,
        assets: {},
        lastCrop: plotState.crop,
        repeatStreak: nextRepeatStreak,
        cropHistory: cropHistory.slice(-4)
    });
    
    updateResourceDisplay();
    showMessage(`Harvested ${finalYield}kg of ${plotState.crop} for ₹${earnings}!`, 'success');
    // Update inventory
    updateInventory(plotState.crop, finalYield);
    updateParametersForPlotAction(row, col, 'harvest', {
        crop: plotState.crop,
        assets: harvestedAssetsSnapshot,
        repeatStreak: nextRepeatStreak
    });
    updateParametersUI();
    return true;
}

// Visual feedback
function showMessage(text, type = 'info') {
    try {
        if (window.notify) {
            if (typeof window.notify[type] === 'function') {
                window.notify[type](text, 3200);
            } else if (typeof window.notify.show === 'function') {
                window.notify.show(text, type, 3200);
            }
        }
        console && console.log && console.log(`[${type}]`, text);
    } catch (e) {
        // Ignore logging failures silently
    }
}

// Save/Load game state
function saveGameState() {
    syncCurrentSoilProfileFromState();
    localStorage.setItem('farmGameState', JSON.stringify(gameState));
}

function loadGameState() {
    const saved = localStorage.getItem('farmGameState');
    if (saved) {
        const parsed = JSON.parse(saved);
        Object.assign(gameState, parsed);
        // Normalize newly added sustainable assets with safe numeric defaults
        gameState.sustainableAssets = gameState.sustainableAssets || {};
        const keys = ['compost','drip','rainwater','mulch','solar','wind','biogas','trees'];
        keys.forEach(k => {
            const cur = gameState.sustainableAssets[k];
            if (typeof cur !== 'number' || cur < 0) gameState.sustainableAssets[k] = 0;
        });
        // Ensure global counts object exists
        gameState.globalAssetCounts = gameState.globalAssetCounts || { solar:0, wind:0, biogas:0, trees:0 };

        // Ensure all soil profiles exist and sync current page view with its profile.
        ['alluvial', 'hillside', 'plateau', 'mountain'].forEach(ensureSoilProfile);
        const activeSoil = (gameState.soilType || 'alluvial').toLowerCase();
        const profile = ensureSoilProfile(activeSoil);
        gameState.resources.water = profile.water;
        gameState.params = { ...profile.params };

        ensureCropSeedStock();
        // Migrate old generic-seed saves into crop seed packs (one-time best effort).
        if (!parsed.cropSeedStock && parsed.resources && Number(parsed.resources.seeds || 0) > 0) {
            const staples = ['rice', 'wheat', 'maize', 'potato', 'barley', 'gram', 'buckwheat', 'sorghum'];
            const legacy = Math.min(200, Math.max(0, Math.round(parsed.resources.seeds || 0)));
            const per = Math.floor(legacy / staples.length);
            if (per > 0) {
                staples.forEach(c => {
                    gameState.cropSeedStock[c] = (gameState.cropSeedStock[c] || 0) + per;
                });
            }
        }
        sanitizeInventory();
        syncTotalSeedsFromCropStock();
    }
}

// Crop growth simulation
function updateCropGrowth() {
    const isFarmPage = !!(document.body && document.body.classList.contains('farm-page') && document.querySelector('.farming-plot'));
    if (!isFarmPage) {
        return;
    }
    // Allow specific farm pages to control growth timing themselves
    if (window.farmBase && window.farmBase.disableBaseGrowth) {
        return;
    }
    const currentTime = Date.now();
    let hasUpdates = false;
    
    Object.keys(gameState.plots).forEach(plotKey => {
        const plot = gameState.plots[plotKey];
        if (plot.crop && plot.plantedTime) {
            const growthTime = currentTime - plot.plantedTime;
            
            // Growth stages based on time (simplified for demo)
            const stageTime = 30000; // 30 seconds per stage for demo
            const newStage = Math.min(4, Math.floor(growthTime / stageTime) + 1);
            
            if (newStage !== plot.stage) {
                plot.stage = newStage;
                plot.ready = newStage >= 4;
                hasUpdates = true;
            }
        }
    });
    // Passive groundwater decay when time passes
    if (gameState && gameState.params) {
        gameState.params.groundwater = clamp01(gameState.params.groundwater - 0.002);
    }
    
    if (hasUpdates) {
        saveGameState();
        // Trigger visual updates if needed
        updatePlotVisuals();
    }
}

function updatePlotVisuals() {
    // This will be implemented by specific farm pages
    console.log('Updating plot visuals...');
}

// Start growth simulation
setInterval(updateCropGrowth, 5000); // Check every 5 seconds

// Export functions for use by specific farm pages
window.farmBase = {
    gameState,
    plantCrop,
    waterPlot,
    harvestCrop,
    getPlotState,
    setPlotState,
    clearAllPlotsForCurrentPage,
    resetParametersForCurrentSoil,
    clearAllPlotsForCurrentPage,
    showMessage,
    updatePlotVisuals,
    // Farm pages can set this to true to take over growth logic (e.g., custom timers)
    disableBaseGrowth: false,
    // New helpers
    setSoilType,
    togglePractice,
    setFertilizerType,
    updateParametersOnAction,
    updateParametersForPlotAction,
    canAdvanceCropForCurrentConditions,
    updateParametersUI,
    updateGrowthInstructions,
    showStepCompleteAnimation,
    getAssetLabel,
    getCropProfile,
    getSustainabilityThresholds,
    fetchPrices,
    getProbability,
    askMentor,
    updateInventory,
    addCropSeeds,
    addSustainableAssetStock,
    ensureCropSeedStock,
    applyGovSupport,
    saveGameState,
    // Suitability & difficulty
    evaluateCropSuitability,
    computeHarvestPenalty,
    // Sustainable assets helpers
    setPlotAsset,
    getPracticesForPlot,
    updateAssetBadges,
    // Marketplace/Storage/News
    sellAllInventory,
    storeAllCereals,
    storeAllProduce,
    renderMarketUI,
    renderStorageUI,
    startNewsTicker
};

// ---------- New Features ----------

function setSoilType(type) {
    // Persist current soil's state before moving to another soil.
    syncCurrentSoilProfileFromState();

    const nextSoil = (type || 'alluvial').toLowerCase();
    gameState.soilType = nextSoil;

    // Load next soil's independent water/parameter profile.
    const profile = ensureSoilProfile(nextSoil);
    gameState.resources.water = profile.water;
    gameState.params = { ...profile.params };

    saveGameState();
    updateResourceDisplay();
    updateParametersUI();
}

function togglePractice(key, value) {
    if (key in gameState.practices) {
        gameState.practices[key] = !!value;
        saveGameState();
    }
}

function setFertilizerType(type) {
    if (type === 'natural' || type === 'artificial') {
        gameState.fertilizerType = type;
        saveGameState();
    }
}

function updateInventory(crop, qtyKg) {
    if (!crop || !qtyKg) return;
    if (!TRACKED_CROPS_SET.has(crop)) return;
    gameState.inventory[crop] = (gameState.inventory[crop] || 0) + qtyKg;
    saveGameState();
    renderInventoryUI();
}

function renderInventoryUI() {
    const container = document.getElementById('inventory-list');
    if (!container) return;
    sanitizeInventory();
    container.innerHTML = '';
    const crops = Object.keys(gameState.inventory);
    if (crops.length === 0) {
        container.textContent = 'No produce yet.';
        // Also refresh market/storage panels to keep UI in sync
        renderMarketUI();
        renderStorageUI();
        return;
    }
    crops.forEach(crop => {
        const qty = gameState.inventory[crop];
        const price = gameState.priceMap[crop] != null ? Math.round(gameState.priceMap[crop]) : '-';
        const cropLabel = getCropProfile(crop).name;
        const row = document.createElement('div');
        row.className = 'inventory-row';
        row.textContent = `${cropLabel}: ${qty} kg @ ₹${price}/kg`;
        container.appendChild(row);
    });
    // Subtle pop when inventory contents change
    container.classList.remove('resource-pop');
    void container.offsetWidth;
    container.classList.add('resource-pop');
    // Keep related UI updated
    renderMarketUI();
    renderStorageUI();
}

function updateParametersOnAction(action) {
    // Simple heuristics for demo
    const p = gameState.params;
    if (action === 'water') {
        // Irrigation normally draws groundwater down.
        p.groundwater = clamp01(p.groundwater - 0.02);
        if (p.groundwater < 0.25) {
            p.soilHealth = clamp01(p.soilHealth - 0.02);
        }
    }
    if (action === 'plant') {
        p.soilHealth = clamp01(p.soilHealth - 0.01);
    }
    if (action === 'harvest') {
        p.soilHealth = clamp01(p.soilHealth + 0.01); // assume residue incorporation
    }
    if (action === 'fertilize-natural') {
        // Natural inputs usually help, but real farms see variability
        const roll = Math.random();
        if (roll < 0.2) {
            // Weak or poorly prepared compost – almost no visible effect
            p.soilHealth = clamp01(p.soilHealth + 0.005);
            showMessage('This batch of natural fertilizer was weak – soil health barely improved.', 'warning');
        } else if (roll > 0.9) {
            // Exceptionally good batch
            p.soilHealth = clamp01(p.soilHealth + 0.10);
            showMessage('Excellent natural fertilizer! Soil structure improved significantly.', 'success');
        } else {
            // Typical expected benefit
            p.soilHealth = clamp01(p.soilHealth + 0.04);
        }
    }
    if (action === 'fertilize-artificial') {
        // Chemical fertilizers give short-term boost but hurt long-term health
        const roll = Math.random();
        if (roll < 0.3) {
            // Good visible response this season
            p.soilHealth = clamp01(p.soilHealth + 0.01);
            showMessage('Artificial fertilizer boosted this crop, but overuse will damage soil.', 'info');
        } else {
            // Net decline in soil quality
            p.soilHealth = clamp01(p.soilHealth - 0.04);
            showMessage('Heavy chemical use is degrading soil health. Switch to sustainable inputs.', 'warning');
        }
        // Mark long-term risk for yield/quality penalties
        gameState.practices.excessChemicalFertilizer = true;
    }
    saveGameState();
}

// Plot-aware parameter updates influenced by installed assets
function updateParametersForPlotAction(row, col, action, context) {
    const p = gameState.params;
    const plot = getPlotState(row, col);
    const ctx = context || {};
    const assets = (ctx.assets) || ((plot && plot.assets) || {});
    if (!p) return;

    if (action === 'plant') {
        // Slight soil disturbance; compost mitigates and improves organic matter
        if (assets.compost) {
            p.soilHealth = clamp01(p.soilHealth + 0.008);
            p.ph = moveToward(p.ph, 6.5, 0.05);
        } else {
            p.soilHealth = clamp01(p.soilHealth - 0.005);
        }
        // Mulch installation before/after planting preserves moisture; tiny boost
        if (assets.mulch) p.soilHealth = clamp01(p.soilHealth + 0.003);
    }
    if (action === 'water') {
        // Watering typically consumes groundwater.
        let depletion = 0.03;
        if (assets.rainwater) depletion -= 0.012; // tank offsets extraction
        if (assets.drip) depletion -= 0.01;       // efficient irrigation
        if (assets.mulch) depletion -= 0.006;     // reduced evaporation demand
        // Renewable assets can slightly reduce pumping stress
        const gc = gameState.globalAssetCounts || {};
        if ((gc.solar|0) > 0) depletion -= Math.min(0.004, (gc.solar|0) * 0.001);
        if ((gc.wind|0) > 0) depletion -= Math.min(0.003, (gc.wind|0) * 0.001);
        // Intersection hubs provide shared infrastructure benefit
        const hubEff = getIntersectionWaterEfficiency(row, col);
        if (hubEff > 0) depletion *= Math.max(0.55, 1 - hubEff);
        depletion = Math.max(0.004, depletion);

        p.groundwater = clamp01(p.groundwater - depletion);
        if (p.groundwater < 0.22 && !assets.drip && !assets.rainwater) {
            p.soilHealth = clamp01(p.soilHealth - 0.02);
        }
    }
    if (action === 'harvest') {
        const harvestedCrop = ctx.crop || (plot && plot.crop) || null;
        const rule = getCropAgronomyRule(harvestedCrop);
        const repeatStreak = ctx.repeatStreak || 1;

        // Base residue effect plus sustainable assets.
        p.soilHealth = clamp01(p.soilHealth + (assets.compost ? 0.018 : 0.008));
        if (assets.mulch) p.soilHealth = clamp01(p.soilHealth + 0.006);

        // Crop-specific real-world style impact.
        if (rule.restorative) {
            p.soilHealth = clamp01(p.soilHealth + 0.018);
            p.groundwater = clamp01(p.groundwater + 0.008);
        } else if (rule.nutrientDemand === 'high') {
            p.soilHealth = clamp01(p.soilHealth - 0.018);
        } else if (rule.nutrientDemand === 'medium') {
            p.soilHealth = clamp01(p.soilHealth - 0.008);
        }

        if (rule.waterNeed === 'high') {
            p.groundwater = clamp01(p.groundwater - 0.012);
        } else if (rule.waterNeed === 'low') {
            p.groundwater = clamp01(p.groundwater + 0.004);
        }

        // Repeating the same crop on the same plot fatigues soil.
        if (repeatStreak >= 2 && !rule.restorative) {
            p.soilHealth = clamp01(p.soilHealth - Math.min(0.04, 0.012 * repeatStreak));
            p.groundwater = clamp01(p.groundwater - Math.min(0.03, 0.008 * repeatStreak));
        }

        // Trees improve microclimate and soil over time
        const gc = gameState.globalAssetCounts || {};
        if ((gc.trees|0) > 0) p.soilHealth = clamp01(p.soilHealth + Math.min(0.01, (gc.trees|0) * 0.002));
    }
    saveGameState();
}

function canAdvanceCropForCurrentConditions(cropId, row, col) {
    const p = gameState.params || {};
    const soil = (gameState.soilType || 'alluvial').toLowerCase();
    const profile = getCropProfile(cropId || '');
    const rule = getCropAgronomyRule(cropId || '');
    const plot = (typeof row === 'number' && typeof col === 'number') ? getPlotState(row, col) : null;
    const assets = (plot && plot.assets) || {};

    let minSoilHealth = soil === 'mountain' ? 0.52 : (soil === 'hillside' ? 0.50 : (soil === 'plateau' ? 0.48 : 0.45));
    if (profile.sensitivity === 'high') minSoilHealth += 0.05;
    if (profile.sensitivity === 'low') minSoilHealth -= 0.03;
    if (rule.nutrientDemand === 'high') minSoilHealth += 0.04;
    if (rule.nutrientDemand === 'low') minSoilHealth -= 0.03;

    let minGroundwater = 0.38;
    if (profile.waterPreference === 'wet') minGroundwater = 0.50;
    if (profile.waterPreference === 'dry') minGroundwater = 0.27;
    if (rule.waterNeed === 'high') minGroundwater = Math.max(minGroundwater, (rule.groundwaterMin || 0.45));
    if (rule.waterNeed === 'low') minGroundwater = Math.min(minGroundwater, (rule.groundwaterMin || 0.25));
    if (assets.drip || assets.rainwater || assets.mulch) minGroundwater = Math.max(0.18, minGroundwater - 0.08);

    if ((rule.soils || []).length && !rule.soils.includes(soil)) {
        return {
            ok: false,
            message: `${profile.name} is not suited to ${soil} soil in this simulation. Choose a crop compatible with this soil.`
        };
    }

    const ph = typeof p.ph === 'number' ? p.ph : 6.5;
    if (rule.ph) {
        const lo = rule.ph[0];
        const hi = rule.ph[1];
        if (ph < lo - 0.25 || ph > hi + 0.25) {
            return {
                ok: false,
                message: `pH ${ph.toFixed(1)} is outside ${profile.name}'s safe range (${lo.toFixed(1)}-${hi.toFixed(1)}). Use compost before advancing.`
            };
        }
    }

    if ((p.soilHealth || 0) < minSoilHealth) {
        return {
            ok: false,
            message: `Soil health is too low for ${profile.name}. Build compost/mulch first.`
        };
    }
    if ((p.groundwater || 0) < minGroundwater) {
        return {
            ok: false,
            message: `Groundwater is too low for ${profile.name}. Add drip or rainwater support before trying to grow further.`
        };
    }

    if (rule.avoidWeather && rule.avoidWeather.includes(p.weather || 'normal') && !(assets.mulch || assets.trees || assets.drip || assets.rainwater)) {
        return {
            ok: false,
            message: `${profile.name} is stressed in ${p.weather} weather. Add protective sustainable assets first.`
        };
    }

    if ((plot && (plot.repeatStreak || 1) >= 3) && !rule.restorative && !(assets.compost || assets.mulch)) {
        return {
            ok: false,
            message: `This plot has repeated ${profile.name} too often. Rotate to a restorative crop or rebuild soil before continuing.`
        };
    }

    return { ok: true, message: '' };
}
// Crop-specific profiles for water and fertilizer behavior and mentoring text
const CROP_PROFILES = {
    // Alluvial basics
    rice:           { name: 'Rice',           waterPreference: 'wet',      sensitivity: 'medium', difficulty: 'medium',  waterHint: 'Rice prefers standing water but still needs bunds to stop soil from washing away.', fertilizerHint: 'Organic manure keeps paddy soils spongy; too much NPK can harden the surface.', },
    wheat:          { name: 'Wheat',          waterPreference: 'moderate', sensitivity: 'low',    difficulty: 'medium',  waterHint: 'Wheat needs regular but not flooded irrigation; conserve groundwater between irrigations.', fertilizerHint: 'Small, balanced fertilizer doses work; avoid repeated heavy NPK on the same field.', },
    maize:          { name: 'Maize',          waterPreference: 'moderate', sensitivity: 'low',    difficulty: 'medium',  waterHint: 'Maize likes moist but airy soil – water deeply, then let the top dry slightly.', fertilizerHint: 'Organic manures combined with modest NPK can keep maize productive without harming soil.', },
    potato:         { name: 'Potato',         waterPreference: 'moderate', sensitivity: 'medium', difficulty: 'medium',  waterHint: 'Potato tubers rot if waterlogged – gentle, even watering is safer.', fertilizerHint: 'Compost plus a little fertilizer is better than heavy chemicals that burn tender roots.', },

    // Hillside crops
    terraced_rice:  { name: 'Terraced Rice', waterPreference: 'wet',      sensitivity: 'medium', difficulty: 'medium',  waterHint: 'Terraced rice needs ponded water, but contour bunds and grass strips slow erosion.', fertilizerHint: 'Organic fertilizers keep terrace soils alive; repeated NPK can crust the terrace surface.', },
    hill_maize:     { name: 'Hill Maize',     waterPreference: 'moderate', sensitivity: 'low',    difficulty: 'medium',  waterHint: 'Hill maize prefers moist but well-drained terraces; avoid over‑flooding slopes.', fertilizerHint: 'Too much chemical N can make maize tall but weak; organic manure builds strong roots.', },
    finger_millet:  { name: 'Finger Millet',  waterPreference: 'dry',      sensitivity: 'low',    difficulty: 'easy',    waterHint: 'Millets survive on low water; light, well‑timed irrigations are enough.', fertilizerHint: 'Millets respond well to farmyard manure; heavy NPK brings little extra benefit.', },
    hill_ginger:    { name: 'Hill Ginger',    waterPreference: 'moderate', sensitivity: 'high',   difficulty: 'hard',    waterHint: 'Ginger needs moist, loose soil and mulch to protect shallow roots.', fertilizerHint: 'Rich compost is ideal; harsh chemicals can easily burn tender ginger rhizomes.', },
    cardamom:       { name: 'Cardamom',       waterPreference: 'moderate', sensitivity: 'high',   difficulty: 'hard',    waterHint: 'Cardamom likes cool, moist, shaded terraces – trees and mulch are very important.', fertilizerHint: 'Shade trees plus organic manure suit cardamom better than strong chemical fertilizers.', },
    capsicum:       { name: 'Hill Capsicum',  waterPreference: 'moderate', sensitivity: 'high',   difficulty: 'medium',  waterHint: 'Capsicum dislikes extremes – avoid both drought and standing water on slopes.', fertilizerHint: 'Gentle organic feeds keep capsicum flowering for longer than sharp chemical doses.', },

    // Plateau crops
    barley:         { name: 'Barley',         waterPreference: 'moderate', sensitivity: 'low',    difficulty: 'medium',  waterHint: 'Barley handles cool, dry winds but still needs timely irrigations.', fertilizerHint: 'Organic matter improves barley root growth; excess NPK can cause lodging.', },
    gram:           { name: 'Gram',           waterPreference: 'dry',      sensitivity: 'medium', difficulty: 'easy',    waterHint: 'Gram is a pulse and tolerates dry spells; over‑watering can hurt nodules.', fertilizerHint: 'Being a nitrogen‑fixing pulse, gram needs less chemical N – compost is usually enough.', },
    sunflower:      { name: 'Sunflower',      waterPreference: 'moderate', sensitivity: 'medium', difficulty: 'medium',  waterHint: 'Deep‑rooted sunflower can search for water, but mulch still reduces stress.', fertilizerHint: 'Balanced nutrients and good organic matter help sunflower fill big, heavy heads.', },
    cotton:         { name: 'Cotton',         waterPreference: 'moderate', sensitivity: 'high',   difficulty: 'hard',    waterHint: 'Cotton dislikes waterlogging; drip and mulch protect it from dry winds and storms.', fertilizerHint: 'Too much chemical fertilizer makes cotton leafy but pest‑prone; organic inputs are safer.', },
    sorghum:        { name: 'Sorghum',        waterPreference: 'dry',      sensitivity: 'low',    difficulty: 'easy',    waterHint: 'Sorghum is very drought‑tolerant; save water and irrigate only at key stages.', fertilizerHint: 'Like other millets, sorghum benefits more from organic matter than heavy NPK.', },

    // Mountain crops
    buckwheat:      { name: 'Buckwheat',      waterPreference: 'dry',      sensitivity: 'low',    difficulty: 'easy',    waterHint: 'Buckwheat is hardy and can handle cooler, drier slopes.', fertilizerHint: 'Light organic manuring is usually enough for buckwheat on mountain soils.', },
    mountain_potato:{ name: 'Mountain Potato',waterPreference: 'moderate', sensitivity: 'medium', difficulty: 'medium',  waterHint: 'Mountain potatoes need steady moisture but rot in waterlogged beds.', fertilizerHint: 'Compost keeps mountain potato beds loose; avoid strong chemical bursts.', },
    mountain_apple: { name: 'Mountain Apple', waterPreference: 'moderate', sensitivity: 'high',   difficulty: 'hard',    waterHint: 'Apple orchards like deep, well‑drained soil with regular but not excessive irrigation.', fertilizerHint: 'Long‑lived apple trees depend on compost and mulch more than repeated chemical sprays.', },
    alpine_herbs:   { name: 'Alpine Herbs',   waterPreference: 'moderate', sensitivity: 'high',   difficulty: 'hard',    waterHint: 'Many alpine herbs prefer cool, moist but not soggy soil conditions.', fertilizerHint: 'Herbs often lose aroma with heavy chemicals – organic nutrition preserves quality.', },
    peach:          { name: 'Peach Orchard',  waterPreference: 'moderate', sensitivity: 'high',   difficulty: 'hard',    waterHint: 'Peach trees need moisture in the root zone but good drainage near the trunk.', fertilizerHint: 'A ring of compost under the canopy is safer than repeated NPK near the stem.', },
    green_peas:     { name: 'Green Peas',     waterPreference: 'moderate', sensitivity: 'medium', difficulty: 'medium',  waterHint: 'Peas like cool, moist soil – mulching helps keep roots comfortable.', fertilizerHint: 'As a legume, peas fix some nitrogen; gentle organic feeds are usually enough.', }
};

function getCropProfile(cropId) {
    return CROP_PROFILES[cropId] || {
        name: titleCase((cropId || 'crop').replace(/_/g, ' ')),
        waterPreference: 'moderate',
        sensitivity: 'medium',
        difficulty: 'medium',
        waterHint: '',
        fertilizerHint: ''
    };
}

function getSustainabilityThresholds(cropId) {
    const profile = getCropProfile(cropId || '');
    if (profile.difficulty === 'easy') {
        return [1, 2, 3];
    }
    if (profile.difficulty === 'hard') {
        return [2, 4, 6];
    }
    return [1, 3, 5];
}

function getAssetLabel(soil, key) {
    const s = soil || gameState.soilType || 'alluvial';
    const bySoil = ASSET_LABELS[s] || ASSET_LABELS.alluvial || {};
    return bySoil[key] || titleCase((key || '').replace(/_/g, ' '));
}

function getRotationSuggestion(soil, currentRule) {
    const s = (soil || 'alluvial').toLowerCase();
    const pool = {
        alluvial: ['maize', 'wheat', 'potato'],
        hillside: ['finger_millet', 'hill_maize', 'capsicum'],
        plateau: ['gram', 'sorghum', 'barley'],
        mountain: ['mountain_peas', 'buckwheat', 'mountain_potato']
    };

    const candidates = pool[s] || ['wheat', 'gram'];
    const selected = candidates.find(c => {
        const r = getCropAgronomyRule(c);
        return !currentRule || r.rotationGroup !== currentRule.rotationGroup;
    }) || candidates[0];
    return getCropProfile(selected).name;
}

// Small visual celebration when a growth step is completed
function showStepCompleteAnimation(row, col) {
    const box = document.getElementById('growth-instructions');
    if (!box) return;
    box.classList.remove('step-complete-glow');
    // restart animation
    void box.offsetWidth;
    box.classList.add('step-complete-glow');

    const sparkle = document.createElement('div');
    sparkle.className = 'step-complete-sparkle';
    sparkle.textContent = '✨';
    box.appendChild(sparkle);
    setTimeout(() => { if (sparkle.parentNode) sparkle.parentNode.removeChild(sparkle); }, 900);
}

// Simple step‑by‑step guidance for any plot, with soil‑ and crop‑aware wording
function updateGrowthInstructions(row, col) {
    const box = document.getElementById('growth-instructions');
    if (!box) return;

    const state = getPlotState(row, col);
    if (!state || !state.crop) {
        box.innerHTML = '<div><strong>No crop on this plot.</strong></div>' +
            '<div>Select a crop on the left, keep the Plant tool active, and click this tile.</div>';
        return;
    }

    const soil = gameState.soilType || 'alluvial';
    const cropId = state.crop;
    const cropProfile = getCropProfile(cropId);
    const cropLabel = cropProfile.name || titleCase(cropId.replace(/_/g, ' '));
    const p = gameState.params || {};
    const assets = state.assets || {};
    const gwPct = Math.round((p.groundwater || 0) * 100);
    const healthPct = Math.round((p.soilHealth || 0) * 100);
    const weather = p.weather || 'normal';
    const stage = state.stage || 1;
    const gate = canAdvanceCropForCurrentConditions(cropId, row, col);
    const rule = getCropAgronomyRule(cropId);
    const repeatStreak = state.repeatStreak || 1;
    const phRange = rule.ph || [5.8, 7.2];
    const phLow = phRange[0];
    const phHigh = phRange[1];

    const compostLabel = getAssetLabel(soil, 'compost');
    const mulchLabel = getAssetLabel(soil, 'mulch');
    const dripLabel = getAssetLabel(soil, 'drip');
    const rainLabel = getAssetLabel(soil, 'rainwater');
    const treesLabel = getAssetLabel(soil, 'trees');

    const alerts = [];
    if (healthPct < 55) alerts.push(`Soil health is only ${healthPct}%. Add ${compostLabel} first.`);
    if (gwPct < 35) alerts.push(`Groundwater is only ${gwPct}%. Use ${dripLabel} or ${rainLabel} before extra watering.`);
    if (p.ph < phLow || p.ph > phHigh) alerts.push(`Soil pH is ${p.ph.toFixed(1)}. ${cropLabel} prefers ${phLow.toFixed(1)}-${phHigh.toFixed(1)}.`);
    if (gameState.practices && gameState.practices.excessChemicalFertilizer) alerts.push('Chemical overuse detected. Switch to Organic Mix now.');
    if (repeatStreak >= 2 && !rule.restorative) alerts.push(`This plot has repeated ${cropLabel} ${repeatStreak} times; rotation is needed to avoid soil fatigue.`);

    let step1 = `Build soil base: install ${compostLabel}${assets.compost ? ' (done)' : ''} and keep ${mulchLabel} cover.`;
    let step2 = `Water only when needed: each watering lowers groundwater. ${dripLabel} and ${rainLabel} reduce extraction.`;
    let step3 = `Match strategy to weather: ${weatherEmoji(weather)} ${titleCase(weather)} now.`;
    let step4 = `Nutrient plan: Organic Mix for ${cropLabel}, with minimal NPK.`;

    if (rule.nutrientDemand === 'high') {
        step1 = `${cropLabel} is a heavy feeder. Start only when soil health is strong and ${compostLabel} is active.`;
        step4 = `Feed in split doses: Organic Mix first, then very small NPK if needed. Do not repeat heavy chemical use.`;
    } else if (rule.restorative) {
        step1 = `${cropLabel} helps recover tired plots. Keep ${mulchLabel} and ${compostLabel} to rebuild soil biology.`;
        step4 = `${cropLabel} can improve the next crop cycle. Use this as a rotation crop after heavy feeders.`;
    }

    if (rule.waterNeed === 'high' || cropProfile.waterPreference === 'wet') {
        step2 = `${cropLabel} needs reliable moisture. Keep groundwater above ${Math.round((rule.groundwaterMin || 0.45) * 100)}% with ${dripLabel}/${rainLabel}.`;
    } else if (rule.waterNeed === 'low' || cropProfile.waterPreference === 'dry') {
        step2 = `${cropLabel} is drought-tolerant. Water lightly and rely on ${mulchLabel} + ${treesLabel} to conserve moisture.`;
    }

    if (weather === 'drought') {
        step3 = `Drought mode: stop frequent watering, add ${mulchLabel}, and prioritize ${rainLabel}.`;
    } else if (weather === 'flood') {
        step3 = `Flood mode: do not water now; strengthen cover with ${mulchLabel} and ${treesLabel}.`;
    } else if (weather === 'hail') {
        step3 = `Cold-stress mode: protect roots with ${mulchLabel} and reduce fertilizer intensity.`;
    }

    if (cropProfile.sensitivity === 'high') {
        step4 = `${cropLabel} is sensitive. Use Organic Mix only and avoid repeated NPK applications.`;
    }
    if (repeatStreak >= 2 && !rule.restorative) {
        const rotateTo = getRotationSuggestion(soil, rule);
        step4 = `Rotation required: after harvest, switch this plot to ${rotateTo} to recover water and nutrient balance.`;
    }

    const stepClass = (index) => {
        if (state.ready || stage > index) return 'growth-step done';
        if (stage === index) return 'growth-step next';
        return 'growth-step pending';
    };

    box.innerHTML = `
        <div><strong>${cropLabel}</strong> on plot (${row}, ${col})</div>
        ${gate.ok ? '<div class="growth-hint">Growth status: ✅ Conditions are suitable for progression.</div>' : `<div class="growth-hint">Growth status: ⛔ Blocked. ${gate.message}</div>`}
        ${alerts.length ? `<div class="growth-hint"><strong>Fix first:</strong> ${alerts.join(' ')}</div>` : ''}
        <ol class="growth-steps">
            <li class="${stepClass(1)}"><span class="step-icon">🪱</span><span><span class="step-label">Step 1:</span> ${step1}</span></li>
            <li class="${stepClass(2)}"><span class="step-icon">💧</span><span><span class="step-label">Step 2:</span> ${step2}</span></li>
            <li class="${stepClass(3)}"><span class="step-icon">☁️</span><span><span class="step-label">Step 3:</span> ${step3}</span></li>
            <li class="${stepClass(4)}"><span class="step-icon">🌿</span><span><span class="step-label">Step 4:</span> ${step4}</span></li>
        </ol>
        <div class="growth-hint">Current soil: ${titleCase(soil)} | Soil health: ${healthPct}% | Groundwater: ${gwPct}% | pH: ${p.ph.toFixed(1)}</div>
        <div class="growth-hint">
            Assets on this plot:
            ${assets.compost ? '<span class="asset-chip active">🪱 Compost</span>' : '<span class="asset-chip">🪱 Compost</span>'}
            ${assets.mulch ? '<span class="asset-chip active">🍂 Mulch</span>' : '<span class="asset-chip">🍂 Mulch</span>'}
            ${assets.drip ? '<span class="asset-chip active">💧 Drip</span>' : '<span class="asset-chip">💧 Drip</span>'}
            ${assets.rainwater ? '<span class="asset-chip active">🌧 Tank</span>' : '<span class="asset-chip">🌧 Tank</span>'}
            ${assets.solar ? '<span class="asset-chip active">☀️ Solar</span>' : '<span class="asset-chip">☀️ Solar</span>'}
            ${assets.wind ? '<span class="asset-chip active">🌬 Wind</span>' : '<span class="asset-chip">🌬 Wind</span>'}
            ${assets.biogas ? '<span class="asset-chip active">🔥 Biogas</span>' : '<span class="asset-chip">🔥 Biogas</span>'}
            ${assets.trees ? '<span class="asset-chip active">🌳 Trees</span>' : '<span class="asset-chip">🌳 Trees</span>'}
        </div>
    `;
}

// Compute intersection hub efficiency for a given plot (0..0.1)
function getIntersectionWaterEfficiency(row, col) {
    try {
        // Check presence of hub flags on neighboring plots' assets markers (stored in plot assets)
        // We'll derive efficiency from nearby installed plot-level assets to approximate hubs.
        // Adjacent plots with drip/rainwater add small benefit.
        const neighbors = [
            [row-1, col], [row+1, col], [row, col-1], [row, col+1]
        ];
        let eff = 0;
        neighbors.forEach(([r,c]) => {
            const n = getPlotState(r, c);
            if (n && n.assets) {
                if (n.assets.drip) eff += 0.02;      // 2% per adjacent drip
                if (n.assets.rainwater) eff += 0.015; // 1.5% per adjacent tank
            }
        });
        return Math.min(0.10, eff);
    } catch(e) { return 0; }
}

function updateParametersUI() {
    // Soil fertility bar
    const fertFill = document.querySelector('.stat-fill.fertility');
    if (fertFill) fertFill.style.width = Math.round(gameState.params.soilHealth * 100) + '%';
    // Water level bar (reuse existing river stat)
    const waterFill = document.querySelector('.stat-fill.water');
    if (waterFill) waterFill.style.width = Math.round(gameState.params.groundwater * 100) + '%';
    // Weather text
    const weatherValue = document.querySelector('.weather-value');
    if (weatherValue) weatherValue.textContent = weatherEmoji(gameState.params.weather) + ' ' + titleCase(gameState.params.weather);
    // pH and exact values (optional elements)
    const phEl = document.getElementById('param-ph');
    if (phEl) phEl.textContent = gameState.params.ph.toFixed(1);
    const hEl = document.getElementById('param-health');
    if (hEl) hEl.textContent = gameState.params.soilHealth.toFixed(2);
    const gEl = document.getElementById('param-ground');
    if (gEl) gEl.textContent = gameState.params.groundwater.toFixed(2);
    const gwCard = document.getElementById('param-groundwater');
    if (gwCard) gwCard.textContent = Math.round(gameState.params.groundwater * 100) + '%';

    // Live mentor nudge when parameters go risky
    const hint = document.getElementById('mentor-live-hint');
    if (hint) {
        const p = gameState.params;
        let msg = '';
        if (p.soilHealth < 0.4) msg = 'Soil health is dropping. Add compost or rotate crops.';
        else if (p.groundwater < 0.35) msg = 'Groundwater is low. Use drip or rainwater harvesting.';
        else if (p.ph < 6.0 || p.ph > 7.0) msg = 'pH suboptimal. Use compost to buffer towards 6.5.';
        else if (gameState.practices.excessChemicalFertilizer) msg = 'Reduce chemical fertilizer to protect soil health.';
        hint.textContent = msg || 'All good. Keep practicing sustainable farming.';
    }
}

function fetchPrices() {
    return fetch('http://127.0.0.1:5001/api/prices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ crops: Object.keys(gameState.inventory).concat(['rice','wheat','potato','maize','tea']) })
    }).then(r => r.json()).then(data => {
        // Capture previous prices for deltas/news
        const prev = { ...(gameState.priceMap || {}) };
        gameState.priceMap = data.prices || {};
        saveGameState();
        renderInventoryUI();
        renderMarketUI(prev);
        // Generate news items for significant moves
        pushPriceNews(prev, gameState.priceMap);
        return gameState.priceMap;
    }).catch(() => {
        // Fallback random prices if backend not running
        const base = { rice: 35, wheat: 25, potato: 20, maize: 28, tea: 250 };
        Object.keys(base).forEach(k => base[k] = Math.max(1, Math.round(base[k] * (0.95 + Math.random()*0.1))));
        const prev = { ...(gameState.priceMap || {}) };
        gameState.priceMap = base;
        renderInventoryUI();
        renderMarketUI(prev);
        pushPriceNews(prev, base);
        return base;
    });
}

// Gather practices including plot-installed assets for AI probability
function getPracticesForPlot(row, col) {
    const active = new Set();
    // Global toggles
    Object.keys(gameState.practices || {}).forEach(k => {
        if (gameState.practices[k]) active.add(k);
    });
    // Map to normalized keys expected by backend
    const normalized = new Set();
    active.forEach(k => {
        if (k === 'dripIrrigation') normalized.add('drip-irrigation');
        else if (k === 'excessChemicalFertilizer') normalized.add('excess-chemical-fertilizer');
        else normalized.add(k);
    });
    // Per-plot assets
    const assets = (getPlotState(row, col) || {}).assets || {};
    if (assets.compost) normalized.add('compost');
    if (assets.drip) normalized.add('drip-irrigation');
    if (assets.rainwater) normalized.add('rainwater'); // currently ignored by backend but future-ready
    return Array.from(normalized);
}

function getProbability(crop, row, col) {
    const payload = {
        crop,
        soil: gameState.soilType,
        params: {
            ph: gameState.params.ph,
            soilHealth: gameState.params.soilHealth,
            groundwater: gameState.params.groundwater,
            weather: gameState.params.weather
        },
        practices: (typeof row === 'number' && typeof col === 'number') ? getPracticesForPlot(row, col) : Object.keys(gameState.practices).filter(k => gameState.practices[k])
    };
    return fetch('http://127.0.0.1:5001/api/probability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    }).then(r => r.json()).then(data => data.probability || 0.5)
      .catch(() => 0.6); // optimistic fallback
}

function askMentor(question) {
    const payload = { question, context: { soil: gameState.soilType, params: gameState.params, practices: gameState.practices } };
    return fetch('http://127.0.0.1:5001/api/mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    }).then(r => r.json()).then(data => data.answer)
      .catch(() => 'Try compost, mulching, and drip irrigation to improve soil health and conserve water.');
}

// ---------- Marketplace & Storage & News ----------

function getPrice(crop) {
    if (!crop) return 0;
    const fallback = { rice: 35, wheat: 25, potato: 20, maize: 28, tea: 250 };
    const p = gameState.priceMap && gameState.priceMap[crop];
    return Math.round(p != null ? p : (fallback[crop] || 20));
}

function renderMarketUI(prevPrices) {
    const el = document.getElementById('market-list');
    if (!el) return;
    const prices = gameState.priceMap || {};
    const prev = prevPrices || gameState.lastPriceMap || {};
    const crops = Object.keys({ ...prices, ...prev }).sort();
    if (crops.length === 0) {
        el.textContent = '';
        return;
    }
    el.innerHTML = '';
    crops.forEach(c => {
        const now = prices[c];
        const was = prev[c];
        const row = document.createElement('div');
        row.style.marginBottom = '2px';
        let deltaStr = '';
        if (now != null && was != null) {
            const diff = Math.round(now - was);
            if (diff !== 0) {
                const sign = diff > 0 ? '▲' : '▼';
                const cls = diff > 0 ? 'color:#A7F432;' : 'color:#FFB3B3;';
                deltaStr = ` <span style="${cls}">${sign} ${Math.abs(diff)}</span>`;
            }
        }
        row.innerHTML = `${titleCase(c)}: ₹${Math.round(now != null ? now : 0)}/kg${deltaStr}`;
        el.appendChild(row);
    });
    // Remember last prices after rendering
    gameState.lastPriceMap = { ...(gameState.priceMap || {}) };
    saveGameState();
}

function sellAllInventory() {
    sanitizeInventory();
    const crops = Object.keys(gameState.inventory || {});
    if (crops.length === 0) {
        showMessage('Nothing to sell.', 'info');
        return 0;
    }
    let totalCoins = 0;
    crops.forEach(crop => {
        const qty = gameState.inventory[crop] || 0;
        if (qty <= 0) return;
        const price = getPrice(crop);
        totalCoins += qty * price;
        gameState.inventory[crop] = 0;
    });
    totalCoins = Math.round(totalCoins);
    if (totalCoins <= 0) {
        showMessage('No marketable produce.', 'info');
        return 0;
    }
    gameState.resources.coins = Math.round((gameState.resources.coins || 0) + totalCoins);
    // Clean zero entries
    Object.keys(gameState.inventory).forEach(k => { if (!gameState.inventory[k]) delete gameState.inventory[k]; });
    saveGameState();
    updateResourceDisplay();
    renderInventoryUI();
    showMessage('Sold all inventory for ₹' + totalCoins + '.', 'success');
    addNews(`Farmers sell produce, earning ₹${totalCoins}.`);
    return totalCoins;
}

const CEREAL_STORAGE_CROPS = new Set([
    'rice', 'wheat', 'maize', 'barley', 'gram', 'sorghum',
    'buckwheat', 'terraced_rice', 'hill_maize', 'finger_millet', 'green_peas', 'mountain_peas'
]);
function isCereal(crop){ return CEREAL_STORAGE_CROPS.has(crop); }
function isProduce(crop){ return TRACKED_CROPS_SET.has(crop) && !isCereal(crop); }

function storageUsed(store) {
    const obj = gameState.storage[store] || {};
    return Object.values(obj).reduce((a,b)=>a+(b||0), 0);
}

function renderStorageUI() {
    sanitizeInventory();
    const siloCapEl = document.getElementById('silo-cap');
    const barnCapEl = document.getElementById('barn-cap');
    const siloList = document.getElementById('silo-list');
    const barnList = document.getElementById('barn-list');
    if (siloCapEl) siloCapEl.textContent = `${storageUsed('silo')}/${gameState.capacities.silo} kg`;
    if (barnCapEl) barnCapEl.textContent = `${storageUsed('barn')}/${gameState.capacities.barn} kg`;
    if (siloList) siloList.innerHTML = '';
    if (barnList) barnList.innerHTML = '';
    // Populate lists
    Object.keys(gameState.storage.silo || {}).forEach(k => {
        const d = document.createElement('div');
        d.textContent = `${titleCase(k)}: ${gameState.storage.silo[k]} kg`;
        if (siloList) siloList.appendChild(d);
    });
    Object.keys(gameState.storage.barn || {}).forEach(k => {
        const d = document.createElement('div');
        d.textContent = `${titleCase(k)}: ${gameState.storage.barn[k]} kg`;
        if (barnList) barnList.appendChild(d);
    });
}

function storeAllCereals() {
    sanitizeInventory();
    const inv = gameState.inventory || {};
    let moved = 0;
    const cap = gameState.capacities.silo;
    let used = storageUsed('silo');
    Object.keys(inv).forEach(crop => {
        if (!isCereal(crop) || used >= cap) return;
        const free = Math.max(0, cap - used);
        if (free <= 0) return;
        const qty = inv[crop] || 0;
        const move = Math.min(qty, free);
        if (move > 0) {
            gameState.storage.silo[crop] = (gameState.storage.silo[crop] || 0) + move;
            inv[crop] = qty - move;
            used += move;
            moved += move;
        }
    });
    // Clean zero entries
    Object.keys(inv).forEach(k => { if (!inv[k]) delete inv[k]; });
    saveGameState();
    renderInventoryUI();
    renderStorageUI();
    if (moved > 0) {
        showMessage('Stored ' + moved + ' kg of cereals in the silo.', 'success');
        addNews('Silo stocks increased by ' + moved + ' kg.');
    } else {
        showMessage('No cereals stored (check capacity or inventory).', 'info');
    }
    return moved;
}

function storeAllProduce() {
    sanitizeInventory();
    const inv = gameState.inventory || {};
    let moved = 0;
    const cap = gameState.capacities.barn;
    let used = storageUsed('barn');
    Object.keys(inv).forEach(crop => {
        if (!isProduce(crop) || used >= cap) return;
        const free = Math.max(0, cap - used);
        if (free <= 0) return;
        const qty = inv[crop] || 0;
        const move = Math.min(qty, free);
        if (move > 0) {
            gameState.storage.barn[crop] = (gameState.storage.barn[crop] || 0) + move;
            inv[crop] = qty - move;
            used += move;
            moved += move;
        }
    });
    Object.keys(inv).forEach(k => { if (!inv[k]) delete inv[k]; });
    saveGameState();
    renderInventoryUI();
    renderStorageUI();
    if (moved > 0) {
        showMessage('Stored ' + moved + ' kg of produce in the barn.', 'success');
        addNews('Barn stocks increased by ' + moved + ' kg.');
    } else {
        showMessage('No produce stored (check capacity or inventory).', 'info');
    }
    return moved;
}

function pushPriceNews(prev, now) {
    if (!prev) prev = {};
    if (!now) now = {};
    const lines = [];
    Object.keys(now).forEach(crop => {
        const a = prev[crop];
        const b = now[crop];
        if (a == null || b == null) return;
        const diff = Math.round(b - a);
        if (Math.abs(diff) >= 2) {
            const dir = diff > 0 ? 'up' : 'down';
            lines.push(`${titleCase(crop)} prices ${dir} ₹${Math.abs(diff)}/kg to ₹${Math.round(b)}.`);
        }
    });
    lines.forEach(addNews);
    // Update last prices snapshot
    gameState.lastPriceMap = { ...(now || {}) };
    saveGameState();
}

let newsTickerTimer = null;
let newsIndex = 0;
function addNews(text) {
    if (!text) return;
    gameState.news = gameState.news || [];
    gameState.news.push(text);
    // Keep last 20
    if (gameState.news.length > 20) gameState.news = gameState.news.slice(-20);
}

function startNewsTicker() {
    const box = document.getElementById('news-ticker');
    if (!box) return;
    if (newsTickerTimer) return; // already running
    if (!gameState.news || gameState.news.length === 0) {
        gameState.news = ['Welcome to the Alluvial Valley Farm. Practice sustainability and watch markets.'];
    }
    newsIndex = 0;
    box.textContent = gameState.news[0] || '';
    newsTickerTimer = setInterval(() => {
        if (!gameState.news || gameState.news.length === 0) return;
        newsIndex = (newsIndex + 1) % gameState.news.length;
        box.textContent = gameState.news[newsIndex] || '';
    }, 4000);
}

// Utilities
function clamp01(v){ return Math.max(0, Math.min(1, v)); }
function titleCase(s){ return (s||'').replace(/\b\w/g, c=>c.toUpperCase()); }
function weatherEmoji(w){
    return ({ normal:'🌤️', drought:'☀️', flood:'🌧️', hail:'🌨️'}[w] || '🌤️');
}

function applyGovSupport() {
    // Simple scheme: PM-KISAN-like top-up when struggling
    const low = gameState.resources.coins < 20 || gameState.resources.seeds < 5 || gameState.resources.water < 10;
    if (!low) {
        showMessage('You are currently above the threshold for support.', 'info');
        return;
    }
    gameState.resources.coins += 100;
    addCropSeeds('rice', 12);
    addCropSeeds('wheat', 12);
    addCropSeeds('maize', 12);
    addCropSeeds('potato', 12);
    gameState.resources.water += 50;
    saveGameState();
    updateResourceDisplay();
    showMessage('Government support credited: ₹100, +50 seeds, +50 water. Use responsibly for sustainable practices.', 'success');
}

// Sustainable asset placement with inventory limits
function setPlotAsset(row, col, key, value) {
    const plot = getPlotState(row, col);
    if (!plot) return false;
    plot.assets = plot.assets || {};
    const already = !!plot.assets[key];
    gameState.sustainableAssets = gameState.sustainableAssets || {};
    const current = gameState.sustainableAssets[key] || 0;

    // Place asset: consume 1 from inventory only if newly installed
    if (value) {
        if (!already) {
            if (current <= 0) {
                const purchased = offerQuickAssetPurchase(key);
                if (!purchased) {
                    showMessage('You have no ' + key + ' units left. Buy more from the marketplace.', 'warning');
                    return false;
                }
            }
            const refreshed = gameState.sustainableAssets[key] || 0;
            gameState.sustainableAssets[key] = Math.max(0, refreshed - 1);
        }
        plot.assets[key] = true;
    } else {
        // Remove asset: return 1 unit to inventory if it was installed
        if (already) {
            plot.assets[key] = false;
            gameState.sustainableAssets[key] = (current || 0) + 1;
        }
    }
    // Maintain global counts for farm-wide assets
    const globalKeys = ['solar','wind','biogas','trees'];
    if (globalKeys.includes(key)) {
        const counts = gameState.globalAssetCounts || (gameState.globalAssetCounts = {});
        // Recompute from all plots to stay consistent
        const all = { solar:0, wind:0, biogas:0, trees:0 };
        Object.keys(gameState.plots || {}).forEach(k => {
            const a = (gameState.plots[k] && gameState.plots[k].assets) || {};
            globalKeys.forEach(g => { if (a[g]) all[g]++; });
        });
        counts.solar = all.solar;
        counts.wind = all.wind;
        counts.biogas = all.biogas;
        counts.trees = all.trees;
    }
    setPlotState(row, col, { assets: plot.assets });
    updateAssetBadges();
    updateResourceDisplay();
    return true;
}

// Update tool buttons to reflect remaining asset counts and disable when zero
function updateAssetBadges() {
    const map = [
        { tool: 'asset-compost', key: 'compost' },
        { tool: 'asset-drip', key: 'drip' },
        { tool: 'asset-rainwater', key: 'rainwater' },
        { tool: 'asset-mulch', key: 'mulch' },
        { tool: 'asset-solar', key: 'solar' },
        { tool: 'asset-wind', key: 'wind' },
        { tool: 'asset-biogas', key: 'biogas' },
        { tool: 'asset-trees', key: 'trees' }
    ];
    map.forEach(({tool, key}) => {
        const btn = document.querySelector('.tool-btn[data-tool="' + tool + '"]');
        if (!btn) return;
        const nameEl = btn.querySelector('.tool-name');
        const sa = gameState.sustainableAssets || {};
        const remain = sa[key] != null ? sa[key] : 0;
        if (nameEl) {
            const baseText = nameEl.getAttribute('data-base') || nameEl.textContent.replace(/\s*\(x\d+\)$/, '');
            nameEl.setAttribute('data-base', baseText);
            nameEl.textContent = baseText + ' (x' + remain + ')';
        }
        if (remain <= 0) {
            btn.setAttribute('disabled', 'disabled');
            btn.classList.add('disabled');
        } else {
            btn.removeAttribute('disabled');
            btn.classList.remove('disabled');
        }
    });
}

// Helpers
function moveToward(value, target, step) {
    if (value < target) return Math.min(target, value + step);
    if (value > target) return Math.max(target, value - step);
    return value;
}
function clampRange(v, min, max){ return Math.max(min, Math.min(max, v)); }

// ---------------- Hard-mode agronomy rules & penalties ----------------
// Detailed crop rules to drive realistic planting, growth, and harvest logic.
const CROP_RULES = {
    __default: { soils: ['alluvial','hillside','plateau','mountain'], ph: [6.0, 7.2], groundwaterMin: 0.35, groundwaterMax: 0.9, waterNeed: 'moderate', nutrientDemand: 'medium', restorative: false, rotationGroup: 'general', avoidWeather: [] },

    rice:           { soils: ['alluvial','hillside'], ph: [5.8, 6.8], groundwaterMin: 0.50, groundwaterMax: 0.95, waterNeed: 'high', nutrientDemand: 'high', restorative: false, rotationGroup: 'cereal', avoidWeather: ['drought'] },
    terraced_rice:  { soils: ['hillside'],            ph: [5.6, 6.8], groundwaterMin: 0.48, groundwaterMax: 0.92, waterNeed: 'high', nutrientDemand: 'high', restorative: false, rotationGroup: 'cereal', avoidWeather: ['drought'] },
    wheat:          { soils: ['alluvial','plateau'],  ph: [6.0, 7.5], groundwaterMin: 0.36, groundwaterMax: 0.78, waterNeed: 'moderate', nutrientDemand: 'medium', restorative: false, rotationGroup: 'cereal', avoidWeather: ['flood'] },
    maize:          { soils: ['alluvial','hillside'], ph: [5.8, 7.2], groundwaterMin: 0.34, groundwaterMax: 0.75, waterNeed: 'moderate', nutrientDemand: 'medium', restorative: false, rotationGroup: 'cereal', avoidWeather: ['flood'] },
    hill_maize:     { soils: ['hillside'],            ph: [5.6, 7.0], groundwaterMin: 0.32, groundwaterMax: 0.70, waterNeed: 'moderate', nutrientDemand: 'medium', restorative: false, rotationGroup: 'cereal', avoidWeather: ['flood'] },
    finger_millet:  { soils: ['hillside','plateau'],  ph: [5.5, 7.5], groundwaterMin: 0.24, groundwaterMax: 0.70, waterNeed: 'low', nutrientDemand: 'low', restorative: true, rotationGroup: 'millet', avoidWeather: ['flood'] },
    barley:         { soils: ['plateau','mountain'],  ph: [6.0, 7.6], groundwaterMin: 0.30, groundwaterMax: 0.72, waterNeed: 'moderate', nutrientDemand: 'low', restorative: false, rotationGroup: 'cereal', avoidWeather: ['flood'] },
    sorghum:        { soils: ['plateau'],             ph: [5.8, 7.8], groundwaterMin: 0.22, groundwaterMax: 0.68, waterNeed: 'low', nutrientDemand: 'low', restorative: true, rotationGroup: 'millet', avoidWeather: ['flood'] },
    buckwheat:      { soils: ['mountain','plateau'],  ph: [5.5, 7.0], groundwaterMin: 0.22, groundwaterMax: 0.66, waterNeed: 'low', nutrientDemand: 'low', restorative: true, rotationGroup: 'millet', avoidWeather: ['flood'] },

    potato:         { soils: ['alluvial','plateau'],  ph: [5.2, 6.8], groundwaterMin: 0.36, groundwaterMax: 0.72, waterNeed: 'moderate', nutrientDemand: 'medium', restorative: false, rotationGroup: 'tuber', avoidWeather: ['flood'] },
    mountain_potato:{ soils: ['mountain'],            ph: [5.2, 6.6], groundwaterMin: 0.34, groundwaterMax: 0.70, waterNeed: 'moderate', nutrientDemand: 'medium', restorative: false, rotationGroup: 'tuber', avoidWeather: ['flood'] },

    tea:            { soils: ['alluvial','hillside','mountain'], ph: [4.5, 5.8], groundwaterMin: 0.44, groundwaterMax: 0.82, waterNeed: 'high', nutrientDemand: 'high', restorative: false, rotationGroup: 'perennial', avoidWeather: ['drought'] },
    hill_ginger:    { soils: ['hillside'],            ph: [5.4, 6.6], groundwaterMin: 0.40, groundwaterMax: 0.78, waterNeed: 'moderate', nutrientDemand: 'high', restorative: false, rotationGroup: 'spice', avoidWeather: ['flood'] },
    cardamom:       { soils: ['hillside','mountain'], ph: [5.0, 6.4], groundwaterMin: 0.42, groundwaterMax: 0.80, waterNeed: 'moderate', nutrientDemand: 'high', restorative: false, rotationGroup: 'spice', avoidWeather: ['drought'] },
    hill_capsicum:  { soils: ['hillside'],            ph: [5.8, 6.8], groundwaterMin: 0.34, groundwaterMax: 0.72, waterNeed: 'moderate', nutrientDemand: 'medium', restorative: false, rotationGroup: 'vegetable', avoidWeather: ['hail'] },
    capsicum:       { soils: ['hillside'],            ph: [5.8, 6.8], groundwaterMin: 0.34, groundwaterMax: 0.72, waterNeed: 'moderate', nutrientDemand: 'medium', restorative: false, rotationGroup: 'vegetable', avoidWeather: ['hail'] },

    gram:           { soils: ['plateau'],             ph: [6.0, 7.8], groundwaterMin: 0.24, groundwaterMax: 0.64, waterNeed: 'low', nutrientDemand: 'low', restorative: true, rotationGroup: 'legume', avoidWeather: ['flood'] },
    mountain_peas:  { soils: ['mountain'],            ph: [5.8, 7.2], groundwaterMin: 0.28, groundwaterMax: 0.66, waterNeed: 'moderate', nutrientDemand: 'low', restorative: true, rotationGroup: 'legume', avoidWeather: ['flood'] },
    green_peas:     { soils: ['mountain'],            ph: [5.8, 7.2], groundwaterMin: 0.28, groundwaterMax: 0.66, waterNeed: 'moderate', nutrientDemand: 'low', restorative: true, rotationGroup: 'legume', avoidWeather: ['flood'] },

    sunflower:      { soils: ['plateau'],             ph: [6.0, 7.5], groundwaterMin: 0.30, groundwaterMax: 0.70, waterNeed: 'moderate', nutrientDemand: 'high', restorative: false, rotationGroup: 'oilseed', avoidWeather: ['flood'] },
    cotton:         { soils: ['plateau'],             ph: [6.0, 8.0], groundwaterMin: 0.34, groundwaterMax: 0.72, waterNeed: 'high', nutrientDemand: 'high', restorative: false, rotationGroup: 'cash', avoidWeather: ['flood'] },
    mountain_apple: { soils: ['mountain'],            ph: [5.5, 6.8], groundwaterMin: 0.36, groundwaterMax: 0.74, waterNeed: 'moderate', nutrientDemand: 'high', restorative: false, rotationGroup: 'orchard', avoidWeather: ['hail'] },
    mountain_peach: { soils: ['mountain'],            ph: [5.8, 7.0], groundwaterMin: 0.34, groundwaterMax: 0.72, waterNeed: 'moderate', nutrientDemand: 'high', restorative: false, rotationGroup: 'orchard', avoidWeather: ['hail'] },
    peach:          { soils: ['mountain'],            ph: [5.8, 7.0], groundwaterMin: 0.34, groundwaterMax: 0.72, waterNeed: 'moderate', nutrientDemand: 'high', restorative: false, rotationGroup: 'orchard', avoidWeather: ['hail'] },
    alpine_herbs:   { soils: ['mountain'],            ph: [5.6, 7.0], groundwaterMin: 0.30, groundwaterMax: 0.68, waterNeed: 'moderate', nutrientDemand: 'medium', restorative: false, rotationGroup: 'herb', avoidWeather: ['hail'] }
};

function getCropAgronomyRule(cropId) {
    return CROP_RULES[cropId] || CROP_RULES.__default;
}

// Evaluate whether a crop can be planted now, and baseline penalty if marginal.
function evaluateCropSuitability(crop, row, col) {
    try {
        const gs = gameState || {};
        const soil = (gs.soilType || 'alluvial').toLowerCase();
        const p = gs.params || {};
        const ph = (typeof p.ph === 'number') ? p.ph : 6.5;
        const gw = (typeof p.groundwater === 'number') ? p.groundwater : 0.5;
        const health = (typeof p.soilHealth === 'number') ? p.soilHealth : 0.6;
        const weather = p.weather || 'normal';
        const plot = getPlotState(row, col);
        const assets = (plot && plot.assets) || {};
        const rule = getCropAgronomyRule(crop);

        const reasons = [];
        let allowed = true;
        let penalty = 1.0;

        if ((rule.soils || []).length && !rule.soils.includes(soil)) {
            allowed = false;
            reasons.push(titleCase(crop.replace(/_/g, ' ')) + ' is not suitable for this soil type.');
        }

        if (rule.ph) {
            const lo = rule.ph[0];
            const hi = rule.ph[1];
            if (ph < lo || ph > hi) {
                const dist = ph < lo ? (lo - ph) : (ph - hi);
                penalty *= dist > 0.6 ? 0.72 : 0.86;
                reasons.push(`pH ${ph.toFixed(1)} is outside the ideal range (${lo.toFixed(1)}-${hi.toFixed(1)}).`);
            }
        }

        const minGw = rule.groundwaterMin || 0.35;
        const maxGw = rule.groundwaterMax || 0.9;
        const hasWaterSupport = !!assets.drip || !!assets.rainwater || !!assets.mulch;
        if (gw < minGw) {
            if (gw < minGw - 0.12 && !hasWaterSupport) {
                allowed = false;
                reasons.push('Groundwater is too low for this crop without drip/rainwater support.');
            } else {
                penalty *= 0.82;
                reasons.push('Groundwater is below ideal for this crop.');
            }
        }
        if (gw > maxGw && !assets.drip) {
            penalty *= 0.9;
            reasons.push('Field moisture is too high; risk of waterlogging.');
        }

        const minHealth = rule.nutrientDemand === 'high' ? 0.56 : (rule.nutrientDemand === 'low' ? 0.42 : 0.48);
        if (health < minHealth) {
            penalty *= (health < minHealth - 0.1 ? 0.75 : 0.88);
            reasons.push('Soil health is too weak for the nutrient demand of this crop.');
        }

        if ((rule.avoidWeather || []).includes(weather)) {
            if (!(assets.mulch || assets.trees || assets.drip || assets.rainwater)) {
                penalty *= 0.82;
                reasons.push('Current weather is risky for this crop without protective assets.');
            }
        }

        const repeatStreak = plot && plot.lastCrop === crop ? ((plot.repeatStreak || 1) + 1) : 1;
        if (repeatStreak >= 2 && !rule.restorative) {
            penalty *= Math.max(0.65, 1 - (repeatStreak - 1) * 0.1);
            reasons.push('Repeated monocropping on this plot is reducing yield potential. Rotate crops.');
        }

        penalty = clampRange(penalty, 0.5, 1.15);
        return { allowed, penalty, reasons };
    } catch (e) {
        return { allowed: true, penalty: 0.9, reasons: ['Estimator error; proceed cautiously.'] };
    }
}

// Dynamic penalties applied at harvest based on evolved parameters and practices.
function computeHarvestPenalty(crop, row, col) {
    try {
        const gs = gameState || {};
        const p = gs.params || {};
        const ph = (typeof p.ph === 'number') ? p.ph : 6.5;
        const gw = (typeof p.groundwater === 'number') ? p.groundwater : 0.5;
        const health = (typeof p.soilHealth === 'number') ? p.soilHealth : 0.6;
        const weather = p.weather || 'normal';
        const plot = getPlotState(row, col);
        const rule = getCropAgronomyRule(crop);
        let mult = 1.0;

        if ((rule.avoidWeather || []).includes(weather)) mult *= 0.86;
        if (weather === 'flood' && rule.waterNeed !== 'high') mult *= 0.9;
        if (weather === 'drought' && rule.waterNeed === 'high') mult *= 0.86;

        if (rule.ph) {
            const lo = rule.ph[0];
            const hi = rule.ph[1];
            if (ph < lo - 0.6 || ph > hi + 0.6) mult *= 0.82;
            else if (ph < lo || ph > hi) mult *= 0.92;
        }

        if (gw < (rule.groundwaterMin || 0.35) - 0.08) mult *= 0.86;
        if (health < (rule.nutrientDemand === 'high' ? 0.5 : 0.42)) mult *= 0.88;

        const repeatStreak = plot && plot.lastCrop === crop ? (plot.repeatStreak || 1) : 1;
        if (repeatStreak >= 2 && !rule.restorative) mult *= Math.max(0.74, 1 - 0.07 * (repeatStreak - 1));

        if (gs.practices && gs.practices.excessChemicalFertilizer) mult *= 0.9;
        return clampRange(mult, 0.65, 1.05);
    } catch (e) {
        return 0.9;
    }
}
// Dynamic economy and storage adjustments
function applyDynamicEconomy() {
    // Keep economy bounded without granting free seeds/coins on reload.
    gameState.resources.coins = Math.max(0, Math.round(gameState.resources.coins || 0));
    ensureCropSeedStock();
    syncTotalSeedsFromCropStock();

    // Dynamic storage: renewable energy and trees improve logistics/capacity slightly
    const gc = gameState.globalAssetCounts || {};
    const siloBase = 100;
    const barnBase = 100;
    const siloBonus = Math.min(100, ((gc.solar|0) + (gc.wind|0)) * 10);
    const barnBonus = Math.min(100, ((gc.biogas|0) + (gc.trees|0)) * 10);
    gameState.capacities.silo = siloBase + siloBonus;
    gameState.capacities.barn = barnBase + barnBonus;
    saveGameState();
}

// Human-friendly names for sustainable assets on each soil, to keep steps and messages cohesive
const ASSET_LABELS = {
    alluvial: {
        compost: 'Compost Pit',
        mulch: 'Mulch Cover',
        drip: 'Drip Irrigation',
        rainwater: 'Rainwater Tank',
        solar: 'Solar Pump',
        wind: 'Wind Turbine',
        biogas: 'Biogas Unit',
        trees: 'Farm Trees'
    },
    hillside: {
        compost: 'Contour Bund',
        mulch: 'Grass Strip',
        drip: 'Drip Irrigation',
        rainwater: 'Hill Tank',
        solar: 'Solar Pump',
        wind: 'Wind Turbine',
        biogas: 'Biogas Unit',
        trees: 'Terrace Trees'
    },
    plateau: {
        compost: 'Compost Pit',
        mulch: 'Mulch Cover',
        drip: 'Drip Irrigation',
        rainwater: 'Farm Pond Tank',
        solar: 'Solar Pump',
        wind: 'Wind Turbine',
        biogas: 'Biogas Unit',
        trees: 'Shelter Belt Trees'
    },
    mountain: {
        compost: 'Compost Pit',
        mulch: 'Mulch Cover',
        drip: 'Drip Irrigation',
        rainwater: 'Snow Melt Tank',
        solar: 'Solar Pump',
        wind: 'Wind Turbine',
        biogas: 'Biogas Unit',
        trees: 'Windbreak Trees'
    }
};