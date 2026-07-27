document.addEventListener('DOMContentLoaded', function() {
    console.log('Hillside Farm JS Loaded');

    try {
        if (window.farmBase && typeof window.farmBase.setSoilType === 'function') {
            window.farmBase.setSoilType('hillside');
        }
    } catch (e) {
        console.warn('Could not set soil type for hillside', e);
    }

    // Take over growth timing for this page (no automatic global growth)
    try {
        if (window.farmBase) {
            window.farmBase.disableBaseGrowth = true;
        }
    } catch (e) {}

    // Wire reset button for this soil to the shared clear helper
    try {
        const resetBtn = document.getElementById('reset-plots-btn');
        if (resetBtn && window.farmBase && typeof window.farmBase.clearAllPlotsForCurrentPage === 'function') {
            resetBtn.addEventListener('click', function() {
                window.farmBase.clearAllPlotsForCurrentPage();
            });
        }
    } catch (e) {}

    setupHillsidePlots();
    window.farmBase.updatePlotVisuals = updateHillsidePlotVisuals;

    // Gentle hillside weather loop for visual learning
        // Show a gentle rain animation roughly every 5 seconds
        setInterval(() => {
            triggerHillsideDrizzle();
        }, 5000);
});

function setupHillsidePlots() {
    const farmingPlots = document.querySelectorAll('.farming-plot');
    farmingPlots.forEach(plot => {
        const row = parseInt(plot.dataset.row);
        const col = parseInt(plot.dataset.col);

        plot.addEventListener('click', function(e) {
            e.preventDefault();
            handleHillsidePlotClick(row, col, plot);
        });

        plot.addEventListener('mouseenter', function() {
            if (!plot.classList.contains('has-crop')) {
                plot.style.filter = 'brightness(1.2) contrast(1.1)';
            }
        });

        plot.addEventListener('mouseleave', function() {
            plot.style.filter = '';
        });

        updateHillsidePlotVisual(row, col, plot);
    });
}

function handleHillsidePlotClick(row, col, plotElement) {
    const plotState = window.farmBase.getPlotState(row, col);
    // Read the active tool directly from the UI to avoid stale state
    const activeToolBtn = document.querySelector('.tool-btn.active');
    let tool = window.farmBase.gameState.selectedTool;
    if (activeToolBtn && activeToolBtn.dataset.tool) {
        const raw = activeToolBtn.dataset.tool;
        // Map fertilizer buttons to the generic fertilizer tool
        if (raw === 'natural-fert' || raw === 'nitrogen' || raw === 'phosphorus' || raw === 'potassium') {
            tool = 'fertilizer';
        } else {
            tool = raw;
        }
    }
    const crop = window.farmBase.gameState.selectedCrop;

    switch (tool) {
        case 'plant':
            if (!plotState.crop) {
                if (window.farmBase.plantCrop(row, col, crop)) {
                    addHillsideSeedDropAnimation(plotElement, crop);
                    updateHillsidePlotVisual(row, col, plotElement);
                    startHillsideGrowthTimer(row, col, plotElement);
                }
            } else if (plotState.ready) {
                if (window.farmBase.harvestCrop(row, col)) {
                    updateHillsidePlotVisual(row, col, plotElement);
                }
            } else {
                window.farmBase.showMessage('This plot already has crops growing!', 'warning');
            }
            break;
        case 'water':
            if (plotState.crop) {
                if (window.farmBase.waterPlot(row, col)) {
                    addHillsideWaterEffect(plotElement);
                    evaluateHillsideSustainableStep(row, col, plotElement, 'water');
                }
            } else {
                window.farmBase.showMessage('Plant something first!', 'warning');
            }
            break;
        case 'fertilizer':
            if (plotState.crop) {
                // Mirror alluvial: fertilizer speeds growth and updates parameters
                window.farmBase.updateParametersOnAction('fertilize-' + window.farmBase.gameState.fertilizerType);
                window.farmBase.showMessage('Fertilizer applied on this hillside plot – watch soil health and growth.', 'success');
                addHillsideFertilizerEffect(plotElement);
                evaluateHillsideSustainableStep(row, col, plotElement, 'fertilizer');
            } else {
                window.farmBase.showMessage('Plant a crop here before using fertilizer.', 'warning');
            }
            break;
        case 'asset-compost':
            placeHillsideAsset(row, col, plotElement, 'compost');
            break;
        case 'asset-drip':
            placeHillsideAsset(row, col, plotElement, 'drip');
            break;
        case 'asset-rainwater':
            placeHillsideAsset(row, col, plotElement, 'rainwater');
            break;
        case 'asset-mulch':
            placeHillsideAsset(row, col, plotElement, 'mulch');
            break;
        case 'asset-solar':
            placeHillsideAsset(row, col, plotElement, 'solar');
            break;
        case 'asset-wind':
            placeHillsideAsset(row, col, plotElement, 'wind');
            break;
        case 'asset-biogas':
            placeHillsideAsset(row, col, plotElement, 'biogas');
            break;
        case 'asset-trees':
            placeHillsideAsset(row, col, plotElement, 'trees');
            break;
        case 'asset-remove':
            removeOneHillsideAsset(row, col, plotElement);
            break;
        case 'harvest':
            if (plotState.crop && plotState.ready) {
                if (window.farmBase.harvestCrop(row, col)) {
                    updateHillsidePlotVisual(row, col, plotElement);
                }
            } else if (plotState.crop) {
                window.farmBase.showMessage('Crop is not ready for harvest yet!', 'warning');
            } else {
                window.farmBase.showMessage('Nothing to harvest here!', 'warning');
            }
                break;
    }

    // Refresh right-sidebar guidance for this specific plot
    try {
        if (window.farmBase && typeof window.farmBase.updateGrowthInstructions === 'function') {
            window.farmBase.updateGrowthInstructions(row, col);
        }
    } catch (e) {}
}

function updateHillsidePlotVisual(row, col, plotElement) {
    const plotState = window.farmBase.getPlotState(row, col);
    const existingOverlays = plotElement.querySelectorAll('.crop-overlay');
    existingOverlays.forEach(o => o.remove());
    const activeAssets = (plotState && plotState.assets) || {};
    plotElement.querySelectorAll('.asset-icon').forEach(iconEl => {
        const key = Array.from(iconEl.classList).find(c => c !== 'asset-icon');
        if (!key || !activeAssets[key]) {
            iconEl.remove();
        }
    });

    plotElement.classList.remove('has-crop', 'stage-1', 'stage-2', 'stage-3', 'stage-4', 'ready-harvest');

    if (plotState.crop) {
        plotElement.classList.add('has-crop');
        plotElement.classList.add('stage-' + plotState.stage);
        if (plotState.ready) plotElement.classList.add('ready-harvest');

        const cropOverlay = document.createElement('div');
        cropOverlay.className = 'crop-overlay crop-stage-' + plotState.stage;

        const stage = plotState.stage || 1;
        const cropImages = {
            terraced_rice: 'assets/images/crops/terraced-rice-stage-' + stage + '.png',
            hill_maize: 'assets/images/crops/hill-maize-stage-' + stage + '.png',
            finger_millet: 'assets/images/crops/finger-millet-stage-' + stage + '.png',
            hill_ginger: 'assets/images/crops/hill-ginger-stage-' + stage + '.png',
            cardamom: 'assets/images/crops/cardamom-stage-' + stage + '.png',
            capsicum: 'assets/images/crops/hill-capsicum-stage-' + stage + '.png'
        };

        const imagePath = cropImages[plotState.crop];
        if (imagePath) {
            cropOverlay.style.backgroundImage = 'url("' + imagePath + '")';
            cropOverlay.style.backgroundSize = 'contain';
            cropOverlay.style.backgroundRepeat = 'no-repeat';
            cropOverlay.style.backgroundPosition = 'center';
            plotElement.appendChild(cropOverlay);
        }
    }
}

function updateHillsidePlotVisuals() {
    const plots = document.querySelectorAll('.farming-plot');
    plots.forEach(plot => {
        const row = parseInt(plot.dataset.row);
        const col = parseInt(plot.dataset.col);
        updateHillsidePlotVisual(row, col, plot);
    });
}

function startHillsideGrowthTimer(row, col, plotElement) {
    const plotState = window.farmBase.getPlotState(row, col);
    if (!plotState.crop) return;
    // Action-driven growth: planting just ensures stage 1 is visible.
    window.farmBase.setPlotState(row, col, { stage: 1, ready: false });
    updateHillsidePlotVisual(row, col, plotElement);
}

// Advance growth a single stage when the player follows a step (water/fertilizer)
function advanceHillsideGrowthStage(row, col, plotElement, reason) {
    const plotState = window.farmBase.getPlotState(row, col);
    if (!plotState.crop) return;

    let nextStage = plotState.stage || 1;
    if (nextStage >= 4) {
        window.farmBase.setPlotState(row, col, { stage: 4, ready: true });
        updateHillsidePlotVisual(row, col, plotElement);
        window.farmBase.showStepCompleteAnimation && window.farmBase.showStepCompleteAnimation(row, col);
        return;
    }

    nextStage += 1;
    const isReady = nextStage >= 4;
    window.farmBase.setPlotState(row, col, { stage: nextStage, ready: isReady });
    updateHillsidePlotVisual(row, col, plotElement);
    window.farmBase.showStepCompleteAnimation && window.farmBase.showStepCompleteAnimation(row, col);
}

function addHillsideSeedDropAnimation(plotElement, cropType) {
    const seed = document.createElement('div');
    seed.className = 'seed-drop-animation';
    const seedImages = {
        terraced_rice: 'assets/images/crops/terraced-rice-icon.png',
        hill_maize: 'assets/images/crops/hill-maize-icon.png',
        finger_millet: 'assets/images/crops/finger-millet-icon.png',
        hill_ginger: 'assets/images/crops/hill-ginger-icon.png',
        cardamom: 'assets/images/crops/cardamom-icon.png',
        capsicum: 'assets/images/crops/hill-capsicum-icon.png'
    };
    seed.style.position = 'absolute';
    seed.style.top = '-20px';
    seed.style.left = '50%';
    seed.style.transform = 'translateX(-50%)';
    seed.style.width = '20px';
    seed.style.height = '20px';
    seed.style.backgroundImage = 'url("' + (seedImages[cropType] || seedImages.terraced_rice) + '")';
    seed.style.backgroundSize = 'contain';
    seed.style.backgroundRepeat = 'no-repeat';
    seed.style.backgroundPosition = 'center';
    seed.style.zIndex = '100';
    seed.style.animation = 'seedDrop 1s ease-in forwards';
    plotElement.appendChild(seed);
    setTimeout(() => { if (seed.parentNode) seed.remove(); }, 1000);
}

function addHillsideWaterEffect(plotElement) {
    const overlay = document.createElement('div');
    overlay.className = 'water-effect-overlay';
    overlay.style.position = 'absolute';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.right = '0';
    overlay.style.bottom = '0';
    overlay.style.backgroundImage = 'url("assets/images/effects/water-effect.png")';
    overlay.style.backgroundSize = 'cover';
    overlay.style.backgroundRepeat = 'no-repeat';
    overlay.style.backgroundPosition = 'center';
    overlay.style.opacity = '0.7';
    overlay.style.zIndex = '95';
    overlay.style.animation = 'fadeInOut 2s ease-in-out forwards';
    plotElement.appendChild(overlay);
    setTimeout(() => { if (overlay.parentNode) overlay.remove(); }, 2000);
}

function addHillsideFertilizerEffect(plotElement) {
    const overlay = document.createElement('div');
    overlay.className = 'fertilizer-effect-overlay';
    overlay.style.position = 'absolute';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.right = '0';
    overlay.style.bottom = '0';
    overlay.style.backgroundImage = 'url("assets/images/effects/fertilizer-effect.png")';
    overlay.style.backgroundSize = 'cover';
    overlay.style.backgroundRepeat = 'no-repeat';
    overlay.style.backgroundPosition = 'center';
    overlay.style.opacity = '0.8';
    overlay.style.zIndex = '96';
    overlay.style.animation = 'fadeInOut 1.8s ease-in-out forwards';
    plotElement.appendChild(overlay);
    setTimeout(() => { if (overlay.parentNode) overlay.remove(); }, 1800);
}

function triggerHillsideDrizzle() {
    try {
        if (window.farmBase && window.farmBase.gameState && window.farmBase.gameState.params) {
            window.farmBase.gameState.params.weather = 'normal';
            window.farmBase.updateParametersUI && window.farmBase.updateParametersUI();
        }
    } catch (e) {}
    // Full-screen gentle raindrop animation across the page
    const rainLayer = document.createElement('div');
    rainLayer.className = 'hillside-rain-layer';
    rainLayer.style.position = 'fixed';
    rainLayer.style.top = '0';
    rainLayer.style.left = '0';
    rainLayer.style.width = '100vw';
    rainLayer.style.height = '100vh';
    rainLayer.style.pointerEvents = 'none';
    rainLayer.style.zIndex = '480';

    if (!document.getElementById('hillside-weather-styles')) {
        const style = document.createElement('style');
        style.id = 'hillside-weather-styles';
        style.textContent = `
            @keyframes hillsideRain {
                0% { transform: translateY(-20px) translateX(0); opacity: 0; }
                10% { opacity: 1; }
                90% { opacity: 1; }
                100% { transform: translateY(100vh) translateX(-5vw); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }

    document.body.appendChild(rainLayer);

    for (let i = 0; i < 40; i++) {
        const drop = document.createElement('div');
        drop.style.position = 'absolute';
        drop.style.width = '2px';
        drop.style.height = '18px';
        drop.style.background = 'linear-gradient(to bottom, rgba(200,220,255,0.9), transparent)';
        drop.style.left = Math.random() * 100 + '%';
        drop.style.top = '-20px';
        const duration = 2 + Math.random() * 2;
        const delay = Math.random() * 2;
        drop.style.animation = `hillsideRain ${duration}s linear infinite`;
        drop.style.animationDelay = `${delay}s`;
        rainLayer.appendChild(drop);
    }

    setTimeout(() => { if (rainLayer.parentNode) rainLayer.remove(); }, 6000);
}

// Sustainable asset helpers for hillside plots
function placeHillsideAsset(row, col, plotElement, key) {
    const state = window.farmBase.getPlotState(row, col);
    if (state && state.assets && state.assets[key]) {
        window.farmBase.showMessage('This plot already has ' + key + ' installed.', 'info');
        return;
    }
    if (window.farmBase.setPlotAsset) {
        const ok = window.farmBase.setPlotAsset(row, col, key, true);
        if (!ok) return;
    }
    const prev = plotElement.querySelector('.asset-icon.' + key);
    if (prev) prev.remove();
    const icon = document.createElement('div');
    icon.className = 'asset-icon ' + key;
    icon.style.position = 'absolute';
    icon.style.width = '26px';
    icon.style.height = '26px';
    icon.style.backgroundSize = 'contain';
    icon.style.backgroundRepeat = 'no-repeat';
    icon.style.zIndex = '103';
    if (key === 'drip') { icon.style.right = '4px'; icon.style.bottom = '4px'; icon.style.backgroundImage = 'url("assets/images/sustainable/water/drip-controller.png")'; }
    else if (key === 'rainwater') { icon.style.left = '4px'; icon.style.bottom = '4px'; icon.style.backgroundImage = 'url("assets/images/sustainable/water/rainwater-tank.png")'; }
    else if (key === 'compost') { icon.style.left = '4px'; icon.style.top = '4px'; icon.style.backgroundImage = 'url("assets/images/sustainable/soil/compost-pit.png")'; }
    else if (key === 'mulch') { icon.style.right = '4px'; icon.style.top = '4px'; icon.style.backgroundImage = 'url("assets/images/sustainable/soil/mulch.png")'; }
    else if (key === 'solar') { icon.style.left = '50%'; icon.style.top = '50%'; icon.style.transform = 'translate(-50%, -50%)'; icon.style.backgroundImage = 'url("assets/images/sustainable/energy/solar-pump.png")'; }
    else if (key === 'wind') { icon.style.left = 'calc(50% - 13px)'; icon.style.top = '2px'; icon.style.backgroundImage = 'url("assets/images/sustainable/energy/wind-turbine.png")'; }
    else if (key === 'biogas') { icon.style.left = '2px'; icon.style.bottom = '2px'; icon.style.backgroundImage = 'url("assets/images/sustainable/energy/biogas.png")'; }
    else if (key === 'trees') { icon.style.right = '2px'; icon.style.top = '2px'; icon.style.backgroundImage = 'url("assets/images/sustainable/energy/trees.png")'; }
    plotElement.appendChild(icon);
    const label = window.farmBase.getAssetLabel
        ? window.farmBase.getAssetLabel(window.farmBase.gameState.soilType, key)
        : key;
    window.farmBase.showMessage('Installed ' + label + ' on this terrace plot.', 'success');
    evaluateHillsideSustainableStep(row, col, plotElement, 'asset', { key });
}

function removeOneHillsideAsset(row, col, plotElement) {
    const state = window.farmBase.getPlotState(row, col);
    if (!state || !state.assets) {
        window.farmBase.showMessage('No assets installed here.', 'info');
        return;
    }
    const keys = ['drip','rainwater','compost','mulch','solar','wind','biogas','trees'];
    const toRemove = keys.find(k => !!state.assets[k]);
    if (!toRemove) {
        window.farmBase.showMessage('No assets installed here.', 'info');
        return;
    }
    const ok = window.farmBase.setPlotAsset(row, col, toRemove, false);
    if (!ok) return;
    const prev = plotElement.querySelector('.asset-icon.' + toRemove);
    if (prev) prev.remove();
    window.farmBase.showMessage('Removed ' + toRemove + ' and returned to inventory.', 'success');
}

// Only advance growth when the player follows sustainable steps
function evaluateHillsideSustainableStep(row, col, plotElement, action, details) {
    const state = window.farmBase.getPlotState(row, col);
    if (!state || !state.crop) return;

    const gate = window.farmBase.canAdvanceCropForCurrentConditions
        ? window.farmBase.canAdvanceCropForCurrentConditions(state.crop, row, col)
        : { ok: true };
    if (!gate.ok) {
        window.farmBase.showMessage(gate.message, 'warning');
        return;
    }

    const p = window.farmBase.gameState.params || {};
    const assets = state.assets || {};
    const profile = window.farmBase.getCropProfile ? window.farmBase.getCropProfile(state.crop) : null;
    let score = state.sustainabilityScore || 0;
    let good = false;

    if (action === 'asset' && details && (details.key === 'compost' || details.key === 'mulch' || details.key === 'trees')) {
        p.soilHealth = Math.min(1, (p.soilHealth || 0) + 0.04);
        good = true;
    } else if (action === 'asset' && details && (details.key === 'drip' || details.key === 'rainwater')) {
        p.groundwater = Math.min(1, (p.groundwater || 0) + 0.03);
        good = true;
    } else if (action === 'water') {
        const gw = p.groundwater || 0.6;
        const pref = (profile && profile.waterPreference) || 'moderate';
        // Drought-tolerant crops (like millets) suffer sooner from over-watering
        const hardThreshold = pref === 'dry' ? 0.7 : 0.8;
        if (gw > hardThreshold && !assets.mulch && !assets.drip && !assets.rainwater) {
            p.soilHealth = Math.max(0, (p.soilHealth || 0) - 0.05);
            p.groundwater = Math.max(0, gw - 0.05);
            window.farmBase.showMessage('On this hillside, extra water without mulch or drip is eroding the soil.', 'warning');
        } else {
            good = true;
        }
    } else if (action === 'fertilizer') {
        const type = window.farmBase.gameState.fertilizerType;
        if (type === 'natural') {
            let gain = 0.03;
            if (profile && profile.sensitivity === 'high') gain += 0.01; // spices/fruit respond well to organic
            if (profile && profile.sensitivity === 'low') gain -= 0.008;  // hardy cereals see smaller visible change
            p.soilHealth = Math.min(1, (p.soilHealth || 0) + gain);
            good = true;
        } else {
            let loss = 0.04;
            if (profile && profile.sensitivity === 'high') loss += 0.02; // cardamom, capsicum are more sensitive
            if (profile && profile.sensitivity === 'low') loss -= 0.01;
            p.soilHealth = Math.max(0, (p.soilHealth || 0) - loss);
            window.farmBase.gameState.practices.excessChemicalFertilizer = true;
            window.farmBase.showMessage('Too much NPK on this slope is harming the soil. Switch back to organic inputs.', 'warning');
        }
    }

    if (good) {
        score += 1;
    } else {
        state.sustainabilityMistakes = (state.sustainabilityMistakes || 0) + 1;
    }

    state.sustainabilityScore = score;
    window.farmBase.gameState.params = p;
    window.farmBase.setPlotState(row, col, state);
    window.farmBase.updateParametersUI && window.farmBase.updateParametersUI();

    const stage = state.stage || 1;
    const thresholds = window.farmBase.getSustainabilityThresholds
        ? window.farmBase.getSustainabilityThresholds(state.crop)
        : [1, 3, 5];
    if (stage === 1 && score >= thresholds[0]) {
        advanceHillsideGrowthStage(row, col, plotElement, 'sustainable');
    } else if (stage === 2 && score >= thresholds[1]) {
        advanceHillsideGrowthStage(row, col, plotElement, 'sustainable');
    } else if (stage === 3 && score >= thresholds[2]) {
        advanceHillsideGrowthStage(row, col, plotElement, 'sustainable');
    }
}
