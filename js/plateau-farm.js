document.addEventListener('DOMContentLoaded', function() {
    console.log('Plateau Farm JS Loaded');

    try {
        if (window.farmBase && typeof window.farmBase.setSoilType === 'function') {
            window.farmBase.setSoilType('plateau');
        }
    } catch (e) {
        console.warn('Could not set soil type for plateau', e);
    }

    // Take over growth timing for this page (no automatic global growth)
    try {
        if (window.farmBase) {
            window.farmBase.disableBaseGrowth = true;

            // Wire reset button (if present) to shared clear helper
            const resetBtn = document.getElementById('reset-plots-btn');
            if (resetBtn && typeof window.farmBase.clearAllPlotsForCurrentPage === 'function') {
                resetBtn.addEventListener('click', function() {
                    window.farmBase.clearAllPlotsForCurrentPage();
                });
            }
        }
    } catch (e) {}

    setupPlateauPlots();
    window.farmBase.updatePlotVisuals = updatePlateauPlotVisuals;

    // Plateau weather loop – show warm dry wind roughly every 6 seconds for testing
    triggerPlateauWind();
    setInterval(() => {
        triggerPlateauWind();
    }, 6000);
});

function setupPlateauPlots() {
    const farmingPlots = document.querySelectorAll('.farming-plot');
    farmingPlots.forEach(plot => {
        const row = parseInt(plot.dataset.row);
        const col = parseInt(plot.dataset.col);

        plot.addEventListener('click', function(e) {
            e.preventDefault();
            handlePlateauPlotClick(row, col, plot);
        });

        plot.addEventListener('mouseenter', function() {
            if (!plot.classList.contains('has-crop')) {
                plot.style.filter = 'brightness(1.1) contrast(1.05)';
            }
        });

        plot.addEventListener('mouseleave', function() {
            plot.style.filter = '';
        });

        updatePlateauPlotVisual(row, col, plot);
    });
}

function handlePlateauPlotClick(row, col, plotElement) {
    const plotState = window.farmBase.getPlotState(row, col);
    // Read the active tool directly from the UI to avoid stale state
    const activeToolBtn = document.querySelector('.tool-btn.active');
    let tool = window.farmBase.gameState.selectedTool;
    if (activeToolBtn && activeToolBtn.dataset.tool) {
        const raw = activeToolBtn.dataset.tool;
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
                    addPlateauSeedDropAnimation(plotElement, crop);
                    updatePlateauPlotVisual(row, col, plotElement);
                    startPlateauGrowthTimer(row, col, plotElement);
                }
            } else if (plotState.ready) {
                if (window.farmBase.harvestCrop(row, col)) {
                    updatePlateauPlotVisual(row, col, plotElement);
                }
            } else {
                window.farmBase.showMessage('This plot already has crops growing!', 'warning');
            }
            break;
        case 'water':
            if (plotState.crop) {
                if (window.farmBase.waterPlot(row, col)) {
                    addPlateauWaterEffect(plotElement);
                    evaluatePlateauSustainableStep(row, col, plotElement, 'water');
                }
            } else {
                window.farmBase.showMessage('Plant something first!', 'warning');
            }
            break;
        case 'fertilizer':
            if (plotState.crop) {
                window.farmBase.updateParametersOnAction('fertilize-' + window.farmBase.gameState.fertilizerType);
                window.farmBase.showMessage('Fertilizer applied on this plateau plot – protect soil while boosting yield.', 'success');
                addPlateauFertilizerEffect(plotElement);
                evaluatePlateauSustainableStep(row, col, plotElement, 'fertilizer');
            } else {
                window.farmBase.showMessage('Plant a crop here before using fertilizer.', 'warning');
            }
            break;
        case 'asset-compost':
            placePlateauAsset(row, col, plotElement, 'compost');
            break;
        case 'asset-drip':
            placePlateauAsset(row, col, plotElement, 'drip');
            break;
        case 'asset-rainwater':
            placePlateauAsset(row, col, plotElement, 'rainwater');
            break;
        case 'asset-mulch':
            placePlateauAsset(row, col, plotElement, 'mulch');
            break;
        case 'asset-solar':
            placePlateauAsset(row, col, plotElement, 'solar');
            break;
        case 'asset-wind':
            placePlateauAsset(row, col, plotElement, 'wind');
            break;
        case 'asset-biogas':
            placePlateauAsset(row, col, plotElement, 'biogas');
            break;
        case 'asset-trees':
            placePlateauAsset(row, col, plotElement, 'trees');
            break;
        case 'asset-remove':
            removeOnePlateauAsset(row, col, plotElement);
            break;
        case 'harvest':
            if (plotState.crop && plotState.ready) {
                if (window.farmBase.harvestCrop(row, col)) {
                    updatePlateauPlotVisual(row, col, plotElement);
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

function updatePlateauPlotVisual(row, col, plotElement) {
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
            wheat: 'assets/images/crops/plateau-wheat-stage-' + stage + '.png',
            barley: 'assets/images/crops/plateau-barley-stage-' + stage + '.png',
            gram: 'assets/images/crops/plateau-gram-stage-' + stage + '.png',
            sunflower: 'assets/images/crops/plateau-sunflower-stage-' + stage + '.png',
            cotton: 'assets/images/crops/plateau-cotton-stage-' + stage + '.png',
            sorghum: 'assets/images/crops/plateau-sorghum-stage-' + stage + '.png'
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

function updatePlateauPlotVisuals() {
    const plots = document.querySelectorAll('.farming-plot');
    plots.forEach(plot => {
        const row = parseInt(plot.dataset.row);
        const col = parseInt(plot.dataset.col);
        updatePlateauPlotVisual(row, col, plot);
    });
}

function startPlateauGrowthTimer(row, col, plotElement) {
    const plotState = window.farmBase.getPlotState(row, col);
    if (!plotState.crop) return;
    // Action-driven growth: planting just ensures stage 1 is visible.
    window.farmBase.setPlotState(row, col, { stage: 1, ready: false });
    updatePlateauPlotVisual(row, col, plotElement);
}

// Advance plateau crop growth one stage per successful step (water/fertilizer)
function advancePlateauGrowthStage(row, col, plotElement, reason) {
    const plotState = window.farmBase.getPlotState(row, col);
    if (!plotState.crop) return;

    let nextStage = plotState.stage || 1;
    if (nextStage >= 4) {
        window.farmBase.setPlotState(row, col, { stage: 4, ready: true });
        updatePlateauPlotVisual(row, col, plotElement);
        window.farmBase.showStepCompleteAnimation && window.farmBase.showStepCompleteAnimation(row, col);
        return;
    }

    nextStage += 1;
    const isReady = nextStage >= 4;
    window.farmBase.setPlotState(row, col, { stage: nextStage, ready: isReady });
    updatePlateauPlotVisual(row, col, plotElement);
    window.farmBase.showStepCompleteAnimation && window.farmBase.showStepCompleteAnimation(row, col);
}

function addPlateauSeedDropAnimation(plotElement, cropType) {
    const seed = document.createElement('div');
    seed.className = 'seed-drop-animation';
    const seedImages = {
        wheat: 'assets/images/crops/plateau-wheat-icon.png',
        barley: 'assets/images/crops/plateau-barley-icon.png',
        gram: 'assets/images/crops/plateau-gram-icon.png',
        sunflower: 'assets/images/crops/plateau-sunflower-icon.png',
        cotton: 'assets/images/crops/plateau-cotton-icon.png',
        sorghum: 'assets/images/crops/plateau-sorghum-icon.png'
    };
    seed.style.position = 'absolute';
    seed.style.top = '-20px';
    seed.style.left = '50%';
    seed.style.transform = 'translateX(-50%)';
    seed.style.width = '20px';
    seed.style.height = '20px';
    seed.style.backgroundImage = 'url("' + (seedImages[cropType] || seedImages.wheat) + '")';
    seed.style.backgroundSize = 'contain';
    seed.style.backgroundRepeat = 'no-repeat';
    seed.style.backgroundPosition = 'center';
    seed.style.zIndex = '100';
    seed.style.animation = 'seedDrop 1s ease-in forwards';
    plotElement.appendChild(seed);
    setTimeout(() => { if (seed.parentNode) seed.remove(); }, 1000);
}

function addPlateauWaterEffect(plotElement) {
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

function addPlateauFertilizerEffect(plotElement) {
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

// Sustainable asset helpers for plateau plots
function placePlateauAsset(row, col, plotElement, key) {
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
    window.farmBase.showMessage('Installed ' + label + ' on this plateau plot.', 'success');
    evaluatePlateauSustainableStep(row, col, plotElement, 'asset', { key });
}

function removeOnePlateauAsset(row, col, plotElement) {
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

// Only advance growth when sustainable plateau steps are followed
function evaluatePlateauSustainableStep(row, col, plotElement, action, details) {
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
        p.soilHealth = Math.min(1, (p.soilHealth || 0) + 0.035);
        good = true;
    } else if (action === 'asset' && details && (details.key === 'drip' || details.key === 'rainwater')) {
        p.groundwater = Math.min(1, (p.groundwater || 0) + 0.03);
        good = true;
    } else if (action === 'water') {
        const gw = p.groundwater || 0.65;
        const weather = p.weather || 'normal';
        const pref = (profile && profile.waterPreference) || 'moderate';
        const droughtHelper = pref === 'dry' ? 0.6 : 0.7;
        if (weather === 'drought' && (assets.drip || assets.rainwater || assets.mulch)) {
            good = true;
        } else if (gw > (pref === 'dry' ? 0.8 : 0.85) && !assets.drip && !assets.rainwater) {
            p.soilHealth = Math.max(0, (p.soilHealth || 0) - 0.04);
            p.groundwater = Math.max(0, gw - 0.05);
            window.farmBase.showMessage('Flooding plateau fields without efficient irrigation is wasting water and stressing soil.', 'warning');
        } else {
            good = true;
        }
    } else if (action === 'fertilizer') {
        const type = window.farmBase.gameState.fertilizerType;
        if (type === 'natural') {
            let gain = 0.025;
            if (profile && profile.sensitivity === 'high') gain += 0.012;
            if (profile && profile.sensitivity === 'low') gain -= 0.007;
            p.soilHealth = Math.min(1, (p.soilHealth || 0) + gain);
            good = true;
        } else {
            let loss = 0.035;
            if (profile && profile.sensitivity === 'high') loss += 0.02;
            if (profile && profile.sensitivity === 'low') loss -= 0.01;
            p.soilHealth = Math.max(0, (p.soilHealth || 0) - loss);
            window.farmBase.gameState.practices.excessChemicalFertilizer = true;
            window.farmBase.showMessage('Excess NPK on this dry plateau is harming long-term soil health.', 'warning');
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
        advancePlateauGrowthStage(row, col, plotElement, 'sustainable');
    } else if (stage === 2 && score >= thresholds[1]) {
        advancePlateauGrowthStage(row, col, plotElement, 'sustainable');
    } else if (stage === 3 && score >= thresholds[2]) {
        advancePlateauGrowthStage(row, col, plotElement, 'sustainable');
    }
}

function triggerPlateauWind() {
    try {
        if (window.farmBase && window.farmBase.gameState && window.farmBase.gameState.params) {
            window.farmBase.gameState.params.weather = 'drought';
            window.farmBase.updateParametersUI && window.farmBase.updateParametersUI();
        }
    } catch (e) {}
    const gust = document.createElement('div');
    gust.style.position = 'fixed';
    gust.style.top = '0';
    gust.style.left = '0';
    gust.style.width = '100vw';
    gust.style.height = '100vh';
    gust.style.pointerEvents = 'none';
    gust.style.zIndex = '9999';
    // Removed the yellow gradient completely so it doesn't wash out the UI
    gust.style.backgroundImage = 'none';
    gust.style.animation = 'fadeInOut 5s ease-in-out forwards';

    // Add keyframes if not present
    if (!document.getElementById('plateau-weather-styles')) {
        const style = document.createElement('style');
        style.id = 'plateau-weather-styles';
        style.textContent = `
            @keyframes windDust {
                0% { transform: translateX(10vw); opacity: 0; }
                10% { opacity: 0.8; }
                90% { opacity: 0.8; }
                100% { transform: translateX(-120vw); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }

    // Embed an actual SVG wave shape to use as the background image for the wind
    // This physically draws a "~" shape with the exact brown color you requested
    const waveSvgLine = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 20'%3E%3Cpath d='M0,10 Q25,0 50,10 T100,10' fill='none' stroke='rgba(139, 69, 19, 0.7)' stroke-width='4' stroke-linecap='round'/%3E%3C/svg%3E";

    // Add dust particles
    for (let i = 0; i < 25; i++) { 
        const dust = document.createElement('div');
        dust.style.position = 'absolute';
        dust.style.width = Math.random() * 100 + 80 + 'px'; // 80-180px wide SVG containers
        dust.style.height = '20px'; // Needs fixed height so the SVG wave has room to curve up and down
        dust.style.backgroundImage = `url("${waveSvgLine}")`;
        dust.style.backgroundSize = '100% 100%';
        dust.style.backgroundRepeat = 'no-repeat';
        dust.style.backgroundColor = 'transparent'; // No solid background anymore, just the wave line
        dust.style.right = '-60px';
        dust.style.top = Math.random() * 100 + '%';
        const duration = 2.0 + Math.random() * 2.0;
        const delay = Math.random() * 1.5;
        // Strict linear movement means they never stutter or stop in the middle
        dust.style.animation = `windDust ${duration}s linear infinite`;
        dust.style.animationDelay = `${delay}s`;
        gust.appendChild(dust);
    }

    document.body.appendChild(gust);
    setTimeout(() => { if (gust.parentNode) gust.remove(); }, 5000);
}
