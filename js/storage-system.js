// ============================================
// STORAGE SYSTEM - SILO & BARN
// ============================================

// Storage data structure (UI view backed by farmBase.gameState.storage when available)
let storageData = {
    silo: {
        capacity: 50,
        used: 0,
        items: []
    },
    barn: {
        capacity: 30,
        used: 0,
        items: [],
        assets: [
            { 
                id: 'solar-pump', 
                name: 'Solar Pump', 
                icon: 'assets/images/sustainable/energy/solar-pump.png', 
                status: 'active',
                benefit: '-30% water cost'
            },
            { 
                id: 'drip-irrigation', 
                name: 'Drip System', 
                icon: 'assets/images/sustainable/water/drip-pipes.png', 
                status: 'active',
                benefit: '+20% water efficiency'
            },
            { 
                id: 'compost-pit', 
                name: 'Compost Pit', 
                icon: 'assets/images/sustainable/soil/compost-pit.png', 
                status: 'active',
                benefit: '+15% organic score'
            },
            { 
                id: 'rainwater', 
                name: 'Rain Harvesting', 
                icon: 'assets/images/sustainable/badges/rainwater.png', 
                status: 'inactive',
                benefit: '+25% water storage',
                cost: 150
            },
            { 
                id: 'wind-turbine', 
                name: 'Wind Turbine', 
                icon: 'assets/images/sustainable/energy/wind-turbine.png', 
                status: 'inactive',
                benefit: 'Free electricity',
                cost: 300
            },
            { 
                id: 'biogas', 
                name: 'Biogas Plant', 
                icon: 'assets/images/sustainable/energy/biogas.png', 
                status: 'inactive',
                benefit: 'Cooking gas + fertilizer',
                cost: 250
            },
            { 
                id: 'mulch', 
                name: 'Mulching System', 
                icon: 'assets/images/sustainable/soil/mulch.png', 
                status: 'inactive',
                benefit: '+10% soil moisture',
                cost: 100
            },
            { 
                id: 'drip-controller', 
                name: 'Drip Controller', 
                icon: 'assets/images/sustainable/water/drip-controller.png', 
                status: 'inactive',
                benefit: 'Auto irrigation',
                cost: 200
            }
        ]
    }
};

// Helper for title-casing crop names when building UI from gameState
function storageTitleCase(str) {
    return (str || '').replace(/\b\w/g, c => c.toUpperCase());
}

function getStorageCropImagePath(cropId) {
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
    return `assets/images/crops/${String(key).replace(/_/g, '-')}-stage-4.png`;
}

const INDEX_TRACKED_CROPS = new Set([
    'rice','wheat','maize','potato','tea','terraced_rice','hill_maize','finger_millet','hill_ginger','cardamom','capsicum','hill_capsicum','barley','gram','sunflower','cotton','sorghum','buckwheat','mountain_potato','mountain_apple','alpine_herbs','mountain_peach','mountain_peas','peach','green_peas'
]);

const INDEX_CEREAL_CROPS = new Set([
    'rice','wheat','maize','barley','gram','sorghum','buckwheat','terraced_rice','hill_maize','finger_millet','mountain_peas','green_peas'
]);

const ASSET_LIBRARY = {
    compost: { name: 'Compost', icon: 'assets/images/sustainable/soil/compost-pit.png', benefit: 'Improves soil health' },
    mulch: { name: 'Mulch', icon: 'assets/images/sustainable/soil/mulch.png', benefit: 'Reduces water loss' },
    drip: { name: 'Drip Irrigation', icon: 'assets/images/sustainable/water/drip-controller.png', benefit: 'Precision watering' },
    rainwater: { name: 'Rainwater Tank', icon: 'assets/images/sustainable/badges/rainwater.png', benefit: 'Stores rain for irrigation' },
    solar: { name: 'Solar Pump', icon: 'assets/images/sustainable/energy/solar-pump.png', benefit: 'Uses clean energy' },
    wind: { name: 'Wind Turbine', icon: 'assets/images/sustainable/energy/wind-turbine.png', benefit: 'Power from wind' },
    biogas: { name: 'Biogas Plant', icon: 'assets/images/sustainable/energy/biogas.png', benefit: 'Converts waste to energy' },
    trees: { name: 'Windbreak Trees', icon: 'assets/images/sustainable/energy/trees.png', benefit: 'Protects crops from wind' }
};

function getSharedGameState() {
    if (window.farmBase && window.farmBase.gameState) {
        return window.farmBase.gameState;
    }
    try {
        const saved = localStorage.getItem('farmGameState');
        if (saved) {
            return JSON.parse(saved);
        }
    } catch (e) {}
    return null;
}

function persistSharedGameState(gs) {
    if (!gs) return;
    try {
        if (window.farmBase && window.farmBase.gameState === gs && typeof window.farmBase.saveGameState === 'function') {
            window.farmBase.saveGameState();
        } else {
            localStorage.setItem('farmGameState', JSON.stringify(gs));
        }
    } catch (e) {}
}

function getCropSellPrice(cropId, storageKey) {
    let pricePerUnit = 25;
    const gs = getSharedGameState();
    if (gs && gs.priceMap && typeof gs.priceMap[cropId] === 'number') {
        pricePerUnit = gs.priceMap[cropId];
    }
    if (storageKey === 'barn') {
        return Math.max(1, Math.round(pricePerUnit * 1.05));
    }
    return Math.max(1, Math.round(pricePerUnit * 0.95));
}

function getActiveAssetCounts(gs) {
    const active = { compost: 0, mulch: 0, drip: 0, rainwater: 0, solar: 0, wind: 0, biogas: 0, trees: 0 };
    Object.keys(gs.plots || {}).forEach(plotKey => {
        const assets = (gs.plots[plotKey] && gs.plots[plotKey].assets) || {};
        Object.keys(active).forEach(key => {
            if (assets[key]) active[key] += 1;
        });
    });
    return active;
}

// Load storage data, preferring shared gameState.storage so harvests drive this UI
function loadStorageData() {
    // If shared farm game state exists, derive storage view directly from it
    const gs = getSharedGameState();
    if (gs) {
        gs.storage = gs.storage || { silo: {}, barn: {} };
        gs.capacities = gs.capacities || { silo: 100, barn: 100 };
        gs.sustainableAssets = gs.sustainableAssets || {};

        // Build silo items from gameState.storage.silo (cereals in kg)
        storageData.silo.items = [];
        storageData.silo.used = 0;
        const siloObj = gs.storage.silo || {};
        storageData.silo.used = Object.values(siloObj).reduce((sum, qty) => sum + Math.max(0, Math.round(Number(qty) || 0)), 0);
        Object.keys(siloObj).forEach(cropId => {
            const qty = Math.max(0, Math.round(Number(siloObj[cropId]) || 0));
            if (!qty || !INDEX_TRACKED_CROPS.has(cropId)) return;
            const iconPath = getStorageCropImagePath(cropId);
            const pricePerUnit = getCropSellPrice(cropId, 'silo');
            storageData.silo.items.push({
                id: cropId,
                name: storageTitleCase(cropId),
                quantity: qty,
                icon: iconPath,
                price: pricePerUnit
            });
        });
        storageData.silo.capacity = Math.max(0, Math.round(Number(gs.capacities.silo) || 0));

        // Build barn produce from gameState.storage.barn
        storageData.barn.items = [];
        storageData.barn.used = 0;
        const barnObj = gs.storage.barn || {};
        storageData.barn.used = Object.values(barnObj).reduce((sum, qty) => sum + Math.max(0, Math.round(Number(qty) || 0)), 0);
        Object.keys(barnObj).forEach(cropId => {
            const qty = Math.max(0, Math.round(Number(barnObj[cropId]) || 0));
            if (!qty || !INDEX_TRACKED_CROPS.has(cropId)) return;
            const iconPath = getStorageCropImagePath(cropId);
            storageData.barn.items.push({
                id: cropId,
                name: storageTitleCase(cropId),
                quantity: qty,
                icon: iconPath,
                price: getCropSellPrice(cropId, 'barn')
            });
        });

        // Build sustainable asset snapshot with available and active counts
        const activeCounts = getActiveAssetCounts(gs);
        storageData.barn.assets = Object.keys(ASSET_LIBRARY).map(key => {
            const meta = ASSET_LIBRARY[key];
            const qty = Math.max(0, Math.round(gs.sustainableAssets[key] || 0));
            const active = activeCounts[key] || 0;
            return {
                id: key,
                name: meta.name,
                icon: meta.icon,
                benefit: meta.benefit,
                quantity: qty,
                activeCount: active,
                status: (active > 0 || qty > 0) ? 'active' : 'inactive'
            };
        });

        // Use barn capacity from shared game state for produce storage
        storageData.barn.capacity = Math.max(0, Math.round(Number(gs.capacities.barn) || 0));
        updateStorageDisplays();
        return;
    }

    // Fallback: legacy localStorage-based storage when gameState is unavailable
    const saved = localStorage.getItem('farmStorageData');
    if (saved) {
        storageData = JSON.parse(saved);
    }
    updateStorageDisplays();
}

// Save storage data to localStorage
function saveStorageData() {
    localStorage.setItem('farmStorageData', JSON.stringify(storageData));
    updateStorageDisplays();
}

// Update storage capacity displays
function updateStorageDisplays() {
    // Update silo
    const siloCapacity = document.getElementById('silo-capacity');
    if (siloCapacity) {
        siloCapacity.textContent = `${storageData.silo.used}/${storageData.silo.capacity}`;
    }
    
    const siloUsed = document.getElementById('silo-used');
    const siloMax = document.getElementById('silo-max');
    const siloFill = document.getElementById('silo-fill');
    if (siloUsed) siloUsed.textContent = storageData.silo.used;
    if (siloMax) siloMax.textContent = storageData.silo.capacity;
    if (siloFill) {
        const percentage = storageData.silo.capacity > 0 ? (storageData.silo.used / storageData.silo.capacity) * 100 : 0;
        siloFill.style.width = percentage + '%';
    }
    
    // Update barn
    const barnCapacity = document.getElementById('barn-capacity');
    if (barnCapacity) {
        barnCapacity.textContent = `${storageData.barn.used}/${storageData.barn.capacity}`;
    }
    
    const barnUsed = document.getElementById('barn-used');
    const barnMax = document.getElementById('barn-max');
    const barnFill = document.getElementById('barn-fill');
    if (barnUsed) barnUsed.textContent = storageData.barn.used;
    if (barnMax) barnMax.textContent = storageData.barn.capacity;
    if (barnFill) {
        const percentage = storageData.barn.capacity > 0 ? (storageData.barn.used / storageData.barn.capacity) * 100 : 0;
        barnFill.style.width = percentage + '%';
    }
}

// Open Silo Modal
function openSiloModal() {
    const modal = document.getElementById('silo-modal');
    if (modal) {
        loadStorageData();
        modal.style.display = 'block';
        renderSiloContents();
    }
}

// Close Silo Modal
function closeSiloModal() {
    const modal = document.getElementById('silo-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Render silo contents (only show stored crops)
function renderSiloContents() {
    const grid = document.getElementById('silo-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    // Add stored crops
    if (storageData.silo.items.length === 0) {
        grid.innerHTML = '<div class="no-items-message">No crops stored yet. Harvest crops from your farm or visit the Marketplace!</div>';
        return;
    }
    
    storageData.silo.items.forEach(crop => {
        const slot = document.createElement('div');
        slot.className = 'storage-slot';
        slot.innerHTML = `
            <img src="${crop.icon}" alt="${crop.name}" class="crop-icon" onerror="this.onerror=null; this.src='assets/images/crops/rice-stage-4.png';">
            <span class="crop-name">${crop.name}</span>
            <span class="crop-quantity">${crop.quantity} units</span>
            <button class="sell-btn" onclick="sellCrop('${crop.id}', ${crop.quantity})">
                Sell ₹${crop.price * crop.quantity}
            </button>
        `;
        grid.appendChild(slot);
    });
    
    // Add empty slots to fill grid
    const emptySlots = Math.max(0, 8 - storageData.silo.items.length);
    for (let i = 0; i < emptySlots; i++) {
        const slot = document.createElement('div');
        slot.className = 'storage-slot empty';
        slot.innerHTML = '<span class="empty-text">Empty Slot</span>';
        grid.appendChild(slot);
    }
}

// Sell crop
function sellCrop(cropId, quantity) {
    const crop = storageData.silo.items.find(c => c.id === cropId);
    if (!crop) return;
    const sellQty = quantity || crop.quantity;

    // When main game state exists, update coins and storage directly there
    if (window.farmBase && window.farmBase.gameState) {
        const gs = window.farmBase.gameState;
        gs.storage = gs.storage || { silo: {}, barn: {} };
        const currentQty = gs.storage.silo[cropId] || 0;
        const actualQty = Math.min(sellQty, currentQty);
        if (actualQty <= 0) return;

        const earnings = crop.price * actualQty;
        gs.storage.silo[cropId] = currentQty - actualQty;
        if (gs.storage.silo[cropId] <= 0) {
            delete gs.storage.silo[cropId];
        }
        gs.resources = gs.resources || {};
        gs.resources.coins = Math.round((gs.resources.coins || 0) + earnings);

        if (typeof window.farmBase.saveGameState === 'function') {
            window.farmBase.saveGameState();
        }
        if (typeof window.farmBase.updateResourceDisplay === 'function') {
            window.farmBase.updateResourceDisplay();
        }

        // Refresh UI view from updated gameState.storage
        loadStorageData();
        renderSiloContents();

        if (window.notify && typeof window.notify.success === 'function') {
            window.notify.success(`Sold ${actualQty} units of ${crop.name} for ₹${earnings}! 💰`);
        }
        return;
    }

    // Fallback legacy behavior when farmBase is not present
    const earnings = crop.price * sellQty;
    const coinsElement = document.getElementById('coins');
    if (coinsElement) {
        const currentCoins = parseInt(coinsElement.textContent) || 0;
        coinsElement.textContent = currentCoins + earnings;
    }
    storageData.silo.items = storageData.silo.items.filter(c => c.id !== cropId);
    storageData.silo.used -= sellQty;
    saveStorageData();
    renderSiloContents();

    if (window.notify && typeof window.notify.success === 'function') {
        window.notify.success(`Sold ${sellQty} units of ${crop.name} for ₹${earnings}! 💰`);
    }
}

// Upgrade silo
function upgradeSilo() {
    const cost = 200;
    const coinsElement = document.getElementById('coins');
    
    if (!coinsElement) return;
    
    const currentCoins = parseInt(coinsElement.textContent) || 0;
    
    if (currentCoins >= cost) {
        const newCoins = currentCoins - cost;
        coinsElement.textContent = newCoins;
        storageData.silo.capacity += 10;
        saveStorageData();
        
        // Sync with shared game state/localStorage
        const gs = getSharedGameState();
        if (gs) {
            gs.resources = gs.resources || {};
            gs.capacities = gs.capacities || { silo: 100, barn: 100 };
            gs.resources.coins = Math.round(newCoins);
            gs.capacities.silo = storageData.silo.capacity;
            persistSharedGameState(gs);
        }
        localStorage.setItem('farmCoins', String(newCoins));

        if (window.notify && typeof window.notify.success === 'function') {
            window.notify.success('Silo upgraded! +10 capacity 📦');
        }
    } else {
        if (window.notify && typeof window.notify.error === 'function') {
            window.notify.error(`Not enough coins! Need ₹${cost}, have ₹${currentCoins}`);
        }
    }
}

// Open Barn Modal
function openBarnModal() {
    const modal = document.getElementById('barn-modal');
    if (modal) {
        loadStorageData();
        modal.style.display = 'block';
        renderBarnContents();
    }
}

// Close Barn Modal
function closeBarnModal() {
    const modal = document.getElementById('barn-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Render barn contents (produce storage + sustainable assets summary)
function renderBarnContents() {
    const grid = document.getElementById('barn-grid');
    if (!grid) return;
    
    grid.innerHTML = '';

    const produceItems = (storageData.barn.items || []).filter(item => item.quantity > 0);
    produceItems.forEach(item => {
        const slot = document.createElement('div');
        slot.className = 'storage-slot';
        slot.innerHTML = `
            <img src="${item.icon}" alt="${item.name}" class="crop-icon" onerror="this.onerror=null; this.src='assets/images/crops/rice-stage-4.png';">
            <span class="crop-name">${item.name}</span>
            <span class="crop-quantity">${item.quantity} units in barn</span>
            <button class="sell-btn" onclick="sellBarnCrop('${item.id}', ${item.quantity})">Sell ₹${item.price * item.quantity}</button>
        `;
        grid.appendChild(slot);
    });

    const assets = storageData.barn.assets || [];
    assets.forEach(asset => {
        if ((asset.quantity || 0) <= 0 && (asset.activeCount || 0) <= 0) return;
        const slot = document.createElement('div');
        slot.className = 'storage-slot';
        const statusText = (asset.activeCount || 0) > 0
            ? `✓ ${asset.activeCount} active on plots`
            : '○ Stored (not placed)';
        slot.innerHTML = `
            <img src="${asset.icon}" alt="${asset.name}" class="asset-icon" onerror="this.style.display='none'">
            <span class="asset-name">${asset.name}</span>
            <span class="asset-status ${asset.activeCount > 0 ? 'active' : 'inactive'}">${statusText}</span>
            <span class="asset-benefit">Owned: ${asset.quantity || 0} units</span>
            <button class="install-btn" onclick="installAsset('${asset.id}')">Place from Farm Page</button>
        `;
        grid.appendChild(slot);
    });
    
    // Add empty slots if less than 8 cards
    const currentCards = produceItems.length + assets.filter(a => (a.quantity || 0) > 0 || (a.activeCount || 0) > 0).length;
    const emptySlots = Math.max(0, 8 - currentCards);
    for (let i = 0; i < emptySlots; i++) {
        const slot = document.createElement('div');
        slot.className = 'storage-slot empty';
        slot.innerHTML = '<span class="empty-text">Empty Slot</span>';
        grid.appendChild(slot);
    }
    
    // Show message if no produce and no assets
    if (currentCards === 0) {
        grid.innerHTML = '<div class="no-items-message">Barn is empty. Store produce from Marketplace Storage & Sales and buy sustainable assets from the Marketplace.</div>';
    }
}

function sellBarnCrop(cropId, quantity) {
    const gs = getSharedGameState();
    if (!gs) return;
    gs.storage = gs.storage || { silo: {}, barn: {} };
    const currentQty = gs.storage.barn[cropId] || 0;
    const actualQty = Math.min(quantity || currentQty, currentQty);
    if (actualQty <= 0) return;

    const price = getCropSellPrice(cropId, 'barn');
    const earnings = price * actualQty;
    gs.storage.barn[cropId] = currentQty - actualQty;
    if (gs.storage.barn[cropId] <= 0) {
        delete gs.storage.barn[cropId];
    }
    gs.resources = gs.resources || {};
    gs.resources.coins = Math.round((gs.resources.coins || 0) + earnings);

    persistSharedGameState(gs);
    const coinsElement = document.getElementById('coins');
    if (coinsElement) {
        coinsElement.textContent = Math.round(gs.resources.coins || 0);
    }

    loadStorageData();
    renderBarnContents();
    if (window.notify && typeof window.notify.success === 'function') {
        window.notify.success(`Sold ${actualQty} units of ${storageTitleCase(cropId)} from barn for ₹${earnings}.`);
    }
}

function installAsset(assetId) {
    const pretty = storageTitleCase(assetId.replace(/_/g, ' '));
    if (window.notify && typeof window.notify.info === 'function') {
        window.notify.info(`${pretty}: select this asset on a farm page toolbar, then click a plot to place it.`);
    }
}

// Upgrade barn
function upgradeBarn() {
    const cost = 300;
    const coinsElement = document.getElementById('coins');
    
    if (!coinsElement) return;
    
    const currentCoins = parseInt(coinsElement.textContent) || 0;
    
    if (currentCoins >= cost) {
        const newCoins = currentCoins - cost;
        coinsElement.textContent = newCoins;
        storageData.barn.capacity += 5;
        saveStorageData();
        
        // Sync with shared game state/localStorage
        const gs = getSharedGameState();
        if (gs) {
            gs.resources = gs.resources || {};
            gs.capacities = gs.capacities || { silo: 100, barn: 100 };
            gs.resources.coins = Math.round(newCoins);
            gs.capacities.barn = storageData.barn.capacity;
            persistSharedGameState(gs);
        }
        localStorage.setItem('farmCoins', String(newCoins));

        if (window.notify && typeof window.notify.success === 'function') {
            window.notify.success('Barn upgraded! +5 capacity 🏚️');
        }
    } else {
        if (window.notify && typeof window.notify.error === 'function') {
            window.notify.error(`Not enough coins! Need ₹${cost}, have ₹${currentCoins}`);
        }
    }
}

// Close modals when clicking outside
window.onclick = function(event) {
    const siloModal = document.getElementById('silo-modal');
    const barnModal = document.getElementById('barn-modal');
    
    if (event.target === siloModal) {
        closeSiloModal();
    }
    if (event.target === barnModal) {
        closeBarnModal();
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadStorageData();
    loadProfileData();
    setInterval(loadStorageData, 2500);
    
    // Setup edit profile form submission
    const editForm = document.getElementById('edit-profile-form');
    if (editForm) {
        editForm.addEventListener('submit', saveProfileData);
    }
});

// ============================================
// PROFILE MANAGEMENT
// ============================================

// Load profile data from localStorage
function loadProfileData() {
    const saved = localStorage.getItem('farmProfileData');
    if (saved) {
        const profile = JSON.parse(saved);
        updateProfileDisplay(profile);
    }
}

// Update profile display
function updateProfileDisplay(profile) {
    if (profile.name) {
        const nameElement = document.getElementById('player-name');
        if (nameElement) nameElement.textContent = profile.name;
    }
    if (profile.landSize) {
        const landElement = document.getElementById('land-size');
        if (landElement) landElement.textContent = profile.landSize + ' acres';
    }
    if (profile.experience) {
        const expElement = document.getElementById('farming-years');
        if (expElement) expElement.textContent = profile.experience + ' years';
    }
    if (profile.state) {
        const stateElement = document.getElementById('farmer-state');
        if (stateElement) stateElement.textContent = profile.state;
    }
    if (profile.primaryCrop) {
        const cropElement = document.getElementById('primary-crop');
        if (cropElement) cropElement.textContent = storageTitleCase(profile.primaryCrop.replace(/_/g, ' '));
    }
}

// Open edit profile modal
function openEditProfileModal() {
    const modal = document.getElementById('edit-profile-modal');
    if (!modal) return;
    
    // Load current values
    const saved = localStorage.getItem('farmProfileData');
    let profile = {
        name: 'Farmer Raj',
        landSize: 2.5,
        experience: 8,
        state: 'Telangana',
        primaryCrop: 'rice'
    };
    
    if (saved) {
        profile = JSON.parse(saved);
    }
    
    // Populate form
    document.getElementById('edit-name').value = profile.name;
    document.getElementById('edit-land').value = profile.landSize;
    document.getElementById('edit-experience').value = profile.experience;
    const stateEl = document.getElementById('edit-state');
    const cropEl = document.getElementById('edit-primary-crop');
    if (stateEl) stateEl.value = profile.state || 'Telangana';
    if (cropEl) cropEl.value = profile.primaryCrop || 'rice';
    
    modal.style.display = 'block';
}

// Close edit profile modal
function closeEditProfileModal() {
    const modal = document.getElementById('edit-profile-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Save profile data
function saveProfileData(event) {
    event.preventDefault();
    
    const profile = {
        name: document.getElementById('edit-name').value,
        landSize: parseFloat(document.getElementById('edit-land').value),
        experience: parseInt(document.getElementById('edit-experience').value),
        state: (document.getElementById('edit-state') && document.getElementById('edit-state').value) || 'Telangana',
        primaryCrop: (document.getElementById('edit-primary-crop') && document.getElementById('edit-primary-crop').value) || 'rice'
    };
    
    localStorage.setItem('farmProfileData', JSON.stringify(profile));
    updateProfileDisplay(profile);
    closeEditProfileModal();

    if (window.notify && typeof window.notify.success === 'function') {
        window.notify.success('Profile updated successfully! ✅');
    }
}
