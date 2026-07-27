// ============================================
// GAME STATE MANAGEMENT WITH LOCALSTORAGE
// ============================================

class GameState {
    constructor() {
        this.storageKey = 'alluvial_farm_state';
        this.state = this.loadState();
        this.initializeState();
    }

    // Initialize default state
    initializeState() {
        const defaultState = {
            resources: {
                seeds: 1000,
                coins: 50,
                water: 100,
                gems: 0,
                diamonds: 0
            },
            parameters: {
                waterLevel: 85,
                fertility: 95,
                temperature: 26,
                soilPH: 6.5,
                yield: 70,
                quality: 80
            },
            sustainableAssets: {
                compost: 5,
                mulch: 5,
                drip: 5,
                rainwater: 5,
                solar: 5,
                wind: 5,
                biogas: 5,
                trees: 5
            },
            installedAssets: {
                compost: [],
                mulch: [],
                drip: [],
                rainwater: [],
                solar: [],
                wind: [],
                biogas: [],
                trees: []
            },
            plots: {},
            selectedCrop: 'rice',
            selectedTool: 'plant',
            lastSaved: Date.now()
        };

        // Merge with existing state (don't overwrite existing data)
        this.state = { ...defaultState, ...this.state };
        this.saveState();
    }

    // Load state from localStorage
    loadState() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            return saved ? JSON.parse(saved) : {};
        } catch (error) {
            console.error('Error loading game state:', error);
            return {};
        }
    }

    // Save state to localStorage
    saveState() {
        try {
            this.state.lastSaved = Date.now();
            localStorage.setItem(this.storageKey, JSON.stringify(this.state));
        } catch (error) {
            console.error('Error saving game state:', error);
        }
    }

    // Get state value
    get(path) {
        const keys = path.split('.');
        let value = this.state;
        for (const key of keys) {
            value = value?.[key];
        }
        return value;
    }

    // Set state value
    set(path, value) {
        const keys = path.split('.');
        let obj = this.state;
        for (let i = 0; i < keys.length - 1; i++) {
            if (!obj[keys[i]]) obj[keys[i]] = {};
            obj = obj[keys[i]];
        }
        obj[keys[keys.length - 1]] = value;
        this.saveState();
        this.updateUI();
    }

    // Update resources
    updateResource(resource, amount) {
        const current = this.get(`resources.${resource}`) || 0;
        this.set(`resources.${resource}`, Math.max(0, current + amount));
    }

    // Update parameters
    updateParameter(param, amount) {
        const current = this.get(`parameters.${param}`) || 0;
        const newValue = Math.max(0, Math.min(100, current + amount));
        this.set(`parameters.${param}`, newValue);
    }

    // Plant crop on plot
    plantCrop(plotId, crop) {
        const seedCost = 10;
        if (this.get('resources.seeds') < seedCost) {
            window.notify.error('Not enough seeds!');
            return false;
        }

        this.state.plots[plotId] = {
            crop: crop,
            plantedAt: Date.now(),
            stage: 1,
            watered: false,
            fertilized: false
        };

        this.updateResource('seeds', -seedCost);
        this.updateParameter('waterLevel', -2);
        this.updateParameter('fertility', -1);
        this.saveState();
        this.updateUI();
        
        window.notify.success(`${crop.charAt(0).toUpperCase() + crop.slice(1)} planted successfully!`);
        return true;
    }

    // Water crop
    waterCrop(plotId) {
        const plot = this.state.plots[plotId];
        if (!plot) {
            window.notify.warning('No crop planted here!');
            return false;
        }

        const waterCost = 5;
        if (this.get('resources.water') < waterCost) {
            window.notify.error('Not enough water!');
            return false;
        }

        plot.watered = true;
        this.updateResource('water', -waterCost);
        this.updateParameter('waterLevel', 3);
        this.saveState();
        
        window.notify.success('Crop watered!');
        return true;
    }

    // Fertilize crop
    fertilizeCrop(plotId, fertType) {
        const plot = this.state.plots[plotId];
        if (!plot) {
            window.notify.warning('No crop planted here!');
            return false;
        }

        plot.fertilized = true;
        plot.fertilizerType = fertType;
        
        // Different fertilizer effects
        const effects = {
            'natural-fert': { fertility: 5, quality: 3 },
            'nitrogen': { fertility: 8, yield: 5 },
            'phosphorus': { quality: 7, yield: 3 },
            'potassium': { fertility: 6, quality: 5 }
        };

        const effect = effects[fertType] || effects['natural-fert'];
        if (effect.fertility) this.updateParameter('fertility', effect.fertility);
        if (effect.quality) this.updateParameter('quality', effect.quality);
        if (effect.yield) this.updateParameter('yield', effect.yield);

        this.saveState();
        window.notify.success('Fertilizer applied!');
        return true;
    }

    // Harvest crop
    harvestCrop(plotId) {
        const plot = this.state.plots[plotId];
        if (!plot) {
            window.notify.warning('No crop planted here!');
            return false;
        }

        // Check if crop is ready (simplified - 30 seconds)
        const growTime = 30000; // 30 seconds for testing
        const elapsed = Date.now() - plot.plantedAt;
        
        if (elapsed < growTime) {
            const remaining = Math.ceil((growTime - elapsed) / 1000);
            window.notify.info(`Crop not ready! Wait ${remaining} more seconds.`);
            return false;
        }

        // Calculate harvest value
        let baseValue = 50;
        if (plot.watered) baseValue *= 1.2;
        if (plot.fertilized) baseValue *= 1.3;
        
        const coins = Math.floor(baseValue);
        this.updateResource('coins', coins);
        this.updateParameter('yield', -5);
        
        delete this.state.plots[plotId];
        this.saveState();
        this.updateUI();
        
        window.notify.success(`Harvested! Earned ₹${coins}`);
        return true;
    }

    // Use sustainable asset
    useSustainableAsset(assetType, plotId) {
        // Consume one unit from sustainableAssets when installing on a plot
        const current = this.get(`sustainableAssets.${assetType}`) || 0;
        if (current <= 0) {
            window.notify && window.notify.warning && window.notify.warning(`No ${assetType} units left. Earn coins and buy more from the marketplace.`, 3500);
            return false;
        }
        this.set(`sustainableAssets.${assetType}`, current - 1);
        
        if (!this.state.installedAssets[assetType]) {
            this.state.installedAssets[assetType] = [];
        }
        this.state.installedAssets[assetType].push({ plotId, installedAt: Date.now() });

        // Apply asset effects
        const effects = {
            compost: { fertility: 10, quality: 5 },
            mulch: { waterLevel: 8, fertility: 5 },
            drip: { waterLevel: 15, yield: 8 },
            rainwater: { waterLevel: 20 },
            solar: { yield: 10 },
            wind: { yield: 8 },
            biogas: { quality: 10 },
            trees: { fertility: 12, quality: 8 }
        };

        const effect = effects[assetType];
        if (effect) {
            Object.keys(effect).forEach(param => {
                this.updateParameter(param, effect[param]);
            });
        }

        this.saveState();
        window.notify.success(`${assetType} installed!`);
        return true;
    }

    // Remove all assets
    removeAllAssets() {
        const totalAssets = Object.values(this.state.installedAssets)
            .reduce((sum, arr) => sum + arr.length, 0);

        if (totalAssets === 0) {
            window.notify.info('No assets installed!');
            return false;
        }

        // Soft-confirm via notification: require a second call shortly after
        if (!window._alluvialRemoveArmed) {
            window._alluvialRemoveArmed = true;
            window.notify && window.notify.warning(`Click remove again within a few seconds to clear all ${totalAssets} assets.`);
            setTimeout(() => { window._alluvialRemoveArmed = false; }, 4000);
            return false;
        }
        window._alluvialRemoveArmed = false;

        // Return assets to inventory
        Object.keys(this.state.installedAssets).forEach(assetType => {
            const count = this.state.installedAssets[assetType].length;
            if (count > 0) {
                const current = this.get(`sustainableAssets.${assetType}`) || 0;
                this.set(`sustainableAssets.${assetType}`, current + count);
            }
        });

        this.state.installedAssets = {
            compost: [],
            mulch: [],
            drip: [],
            rainwater: [],
            solar: [],
            wind: [],
            biogas: [],
            trees: []
        };

        this.saveState();
        this.updateUI();
        window.notify.success(`All assets removed!`);
        return true;
    }

    // Update UI with current state
    updateUI() {
        // Update resources
        const updateElement = (id, value) => {
            const el = document.getElementById(id);
            if (el) el.textContent = value;
        };

        updateElement('seeds-count', this.get('resources.seeds'));
        updateElement('coins-count', this.get('resources.coins'));
        updateElement('water-count', this.get('resources.water'));

        // Update parameters
        updateElement('water-status', `${this.get('parameters.waterLevel')}%`);
        updateElement('fertility-status', `${this.get('parameters.fertility')}%`);
        updateElement('temp-status', `${this.get('parameters.temperature')}°C`);
        updateElement('param-ph', this.get('parameters.soilPH'));
        updateElement('yield-value', `${this.get('parameters.yield')}%`);
        updateElement('quality-value', `${this.get('parameters.quality')}%`);

        // Update meter bars
        const updateMeter = (id, value) => {
            const el = document.getElementById(id);
            if (el) el.style.width = `${value}%`;
        };

        updateMeter('yield-meter', this.get('parameters.yield'));
        updateMeter('quality-meter', this.get('parameters.quality'));

        // Update sustainable asset counts (displayed in badges)
        this.updateAssetBadges();

        // Update news ticker
        this.updateNewsTicker();
    }

    // Update asset count badges
    updateAssetBadges() {
        const assets = ['compost', 'mulch', 'drip', 'rainwater', 'solar', 'wind', 'biogas', 'trees'];
        assets.forEach(asset => {
            const btn = document.querySelector(`[data-tool="asset-${asset}"]`);
            if (btn) {
                let badge = btn.querySelector('.asset-count-badge');
                if (!badge) {
                    badge = document.createElement('span');
                    badge.className = 'asset-count-badge';
                    btn.appendChild(badge);
                }
                badge.textContent = this.get(`sustainableAssets.${asset}`) || 0;
            }
        });
    }

    // Update news ticker with dynamic messages
    updateNewsTicker() {
        const newsEl = document.getElementById('news-text');
        if (!newsEl) return;

        const messages = [
            `Water level: ${this.get('parameters.waterLevel')}% - ${this.get('parameters.waterLevel') < 50 ? 'Need irrigation!' : 'Good condition'}`,
            `Soil fertility: ${this.get('parameters.fertility')}% - ${this.get('parameters.fertility') < 60 ? 'Apply fertilizer!' : 'Excellent'}`,
            `Expected yield: ${this.get('parameters.yield')}%`,
            `Organic quality: ${this.get('parameters.quality')}%`,
            `Weather: ${this.get('parameters.temperature')}°C - ${this.get('parameters.temperature') > 30 ? 'Hot day, increase watering' : 'Perfect for farming'}`,
            `Tip: Use sustainable assets to boost parameters!`
        ];

        // Rotate news every 5 seconds
        let currentIndex = 0;
        setInterval(() => {
            newsEl.textContent = messages[currentIndex];
            currentIndex = (currentIndex + 1) % messages.length;
        }, 5000);
    }

    // Reset game (for testing)
    resetGame() {
        if (!window._alluvialResetArmed) {
            window._alluvialResetArmed = true;
            window.notify && window.notify.warning('Click reset again within a few seconds to erase all alluvial farm progress.');
            setTimeout(() => { window._alluvialResetArmed = false; }, 4000);
            return;
        }
        window._alluvialResetArmed = false;

        localStorage.removeItem(this.storageKey);
        this.state = {};
        this.initializeState();
        this.updateUI();
        window.notify.info('Game reset!');
        location.reload();
    }
}

// Initialize global game state
window.gameState = new GameState();

// Auto-save every 30 seconds
setInterval(() => {
    window.gameState.saveState();
}, 30000);

// Save on page unload
window.addEventListener('beforeunload', () => {
    window.gameState.saveState();
});
