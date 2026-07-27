// Mountain Farm logic aligned with alluvial-style planting but with mountain crops and snowfall visuals

document.addEventListener('DOMContentLoaded', function() {
    console.log('Mountain Farm JS Loaded (simplified)');

    try {
        if (window.farmBase && typeof window.farmBase.setSoilType === 'function') {
            window.farmBase.setSoilType('mountain');
        }
    } catch (e) {
        console.warn('Could not set soil type for mountain', e);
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

    setupMountainPlots();
    window.farmBase.updatePlotVisuals = updateMountainPlotVisuals;

    // Light weather loop – show snowfall roughly every 5 seconds
    setInterval(() => {
        triggerMountainSnowfall();
    }, 5000);
});

function setupMountainPlots() {
    const farmingPlots = document.querySelectorAll('.farming-plot');
    farmingPlots.forEach(plot => {
        const row = parseInt(plot.dataset.row);
        const col = parseInt(plot.dataset.col);

        plot.addEventListener('click', function(e) {
            e.preventDefault();
            handleMountainPlotClick(row, col, plot);
        });

        plot.addEventListener('mouseenter', function() {
            if (!plot.classList.contains('has-crop')) {
                plot.style.filter = 'brightness(1.1) contrast(1.05)';
            }
        });

        plot.addEventListener('mouseleave', function() {
            plot.style.filter = '';
        });

        updateMountainPlotVisual(row, col, plot);
    });
}

function handleMountainPlotClick(row, col, plotElement) {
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
                    addMountainSeedDropAnimation(plotElement, crop);
                    updateMountainPlotVisual(row, col, plotElement);
                    startMountainGrowthTimer(row, col, plotElement);
                }
            } else if (plotState.ready) {
                if (window.farmBase.harvestCrop(row, col)) {
                    updateMountainPlotVisual(row, col, plotElement);
                    addMountainHarvestEffect(plotElement);
                }
            } else {
                window.farmBase.showMessage('This plot already has crops growing!', 'warning');
            }
            break;
        case 'water':
            if (plotState.crop) {
                if (window.farmBase.waterPlot(row, col)) {
                    addMountainWaterEffect(plotElement);
                    evaluateMountainSustainableStep(row, col, plotElement, 'water');
                }
            } else {
                window.farmBase.showMessage('Plant something first!', 'warning');
            }
            break;
        case 'fertilizer':
            if (plotState.crop) {
                window.farmBase.updateParametersOnAction('fertilize-' + window.farmBase.gameState.fertilizerType);
                window.farmBase.showMessage('Fertilizer applied on this mountain plot – help roots in cold, shallow soil.', 'success');
                addMountainFertilizerEffect(plotElement);
                evaluateMountainSustainableStep(row, col, plotElement, 'fertilizer');
            } else {
                window.farmBase.showMessage('Plant a crop here before using fertilizer.', 'warning');
            }
            break;
        case 'asset-compost':
            placeSustainableAssetMountain(row, col, plotElement, 'compost');
            break;
        case 'asset-drip':
            placeSustainableAssetMountain(row, col, plotElement, 'drip');
            break;
        case 'asset-rainwater':
            placeSustainableAssetMountain(row, col, plotElement, 'rainwater');
            break;
        case 'asset-mulch':
            placeSustainableAssetMountain(row, col, plotElement, 'mulch');
            break;
        case 'asset-solar':
            placeSustainableAssetMountain(row, col, plotElement, 'solar');
            break;
        case 'asset-wind':
            placeSustainableAssetMountain(row, col, plotElement, 'wind');
            break;
        case 'asset-biogas':
            placeSustainableAssetMountain(row, col, plotElement, 'biogas');
            break;
        case 'asset-trees':
            placeSustainableAssetMountain(row, col, plotElement, 'trees');
            break;
        case 'asset-remove':
            removeOneAssetMountain(row, col, plotElement);
            break;
        case 'harvest':
            if (plotState.crop && plotState.ready) {
                if (window.farmBase.harvestCrop(row, col)) {
                    updateMountainPlotVisual(row, col, plotElement);
                    addMountainHarvestEffect(plotElement);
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

function updateMountainPlotVisualLegacy(row, col, plotElement) {
    const plotState = window.farmBase.getPlotState(row, col);
    const existingOverlays = plotElement.querySelectorAll('.crop-overlay');
    existingOverlays.forEach(o => o.remove());

    plotElement.classList.remove('has-crop', 'stage-1', 'stage-2', 'stage-3', 'stage-4', 'ready-harvest');

    if (plotState.crop) {
        plotElement.classList.add('has-crop');
        plotElement.classList.add('stage-' + plotState.stage);
        if (plotState.ready) plotElement.classList.add('ready-harvest');

        const cropOverlay = document.createElement('div');
        cropOverlay.className = 'crop-overlay crop-stage-' + plotState.stage;

        const stage = plotState.stage || 1;
        const cropImages = {
            buckwheat: 'assets/images/crops/mountain-buckwheat-stage-' + stage + '.png',
            mountain_potato: 'assets/images/crops/mountain-potato-stage-' + stage + '.png',
            mountain_apple: 'assets/images/crops/mountain-apple-stage-' + stage + '.png',
            alpine_herbs: 'assets/images/crops/alpine-herbs-stage-' + stage + '.png',
            peach: 'assets/images/crops/mountain-peach-stage-' + stage + '.png',
            green_peas: 'assets/images/crops/mountain-peas-stage-' + stage + '.png'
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

function updateMountainPlotVisualsLegacy() {
    const plots = document.querySelectorAll('.farming-plot');
    plots.forEach(plot => {
        const row = parseInt(plot.dataset.row);
        const col = parseInt(plot.dataset.col);
        updateMountainPlotVisual(row, col, plot);
    });
}

function startMountainGrowthTimer(row, col, plotElement) {
    const plotState = window.farmBase.getPlotState(row, col);
    if (!plotState.crop) return;
    // Action-driven growth: planting just ensures stage 1 is visible.
    window.farmBase.setPlotState(row, col, { stage: 1, ready: false });
    updateMountainPlotVisual(row, col, plotElement);
}

// Advance mountain crop growth one stage per successful step (water/fertilizer)
function advanceMountainGrowthStage(row, col, plotElement, reason) {
    const plotState = window.farmBase.getPlotState(row, col);
    if (!plotState.crop) return;

    let nextStage = plotState.stage || 1;
    if (nextStage >= 4) {
        window.farmBase.setPlotState(row, col, { stage: 4, ready: true });
        updateMountainPlotVisual(row, col, plotElement);
        window.farmBase.showStepCompleteAnimation && window.farmBase.showStepCompleteAnimation(row, col);
        return;
    }

    nextStage += 1;
    const isReady = nextStage >= 4;
    window.farmBase.setPlotState(row, col, { stage: nextStage, ready: isReady });
    updateMountainPlotVisual(row, col, plotElement);
    window.farmBase.showStepCompleteAnimation && window.farmBase.showStepCompleteAnimation(row, col);
}

function addMountainSeedDropAnimation(plotElement, cropType) {
    const seed = document.createElement('div');
    seed.className = 'seed-drop-animation';
    const seedImages = {
        buckwheat: 'assets/images/crops/mountain-buckwheat-icon.png',
        mountain_potato: 'assets/images/crops/mountain-potato-icon.png',
        mountain_apple: 'assets/images/crops/mountain-apple-icon.png',
        alpine_herbs: 'assets/images/crops/alpine-herbs-icon.png',
        peach: 'assets/images/crops/mountain-peach-icon.png',
        green_peas: 'assets/images/crops/mountain-peas-icon.png'
    };
    seed.style.position = 'absolute';
    seed.style.top = '-20px';
    seed.style.left = '50%';
    seed.style.transform = 'translateX(-50%)';
    seed.style.width = '20px';
    seed.style.height = '20px';
    seed.style.backgroundImage = 'url("' + (seedImages[cropType] || seedImages.buckwheat) + '")';
    seed.style.backgroundSize = 'contain';
    seed.style.backgroundRepeat = 'no-repeat';
    seed.style.backgroundPosition = 'center';
    seed.style.zIndex = '100';
    seed.style.animation = 'seedDrop 1s ease-in forwards';
    plotElement.appendChild(seed);
    setTimeout(() => { if (seed.parentNode) seed.remove(); }, 1000);
}

function addMountainWaterEffect(plotElement) {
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

function addMountainFertilizerEffect(plotElement) {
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
    overlay.style.opacity = '0.85';
    overlay.style.zIndex = '96';
    overlay.style.animation = 'fadeInOut 1.8s ease-in-out forwards';
    plotElement.appendChild(overlay);
    setTimeout(() => { if (overlay.parentNode) overlay.remove(); }, 1800);
}

// Only advance growth when sustainable mountain steps are followed
function evaluateMountainSustainableStep(row, col, plotElement, action, details) {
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
        const gw = p.groundwater || 0.75;
        const weather = p.weather || 'normal';
        if (weather === 'hail' && !assets.greenhouse && !assets.windbreak) {
            p.soilHealth = Math.max(0, (p.soilHealth || 0) - 0.04);
            window.farmBase.showMessage('Cold, stormy weather without protection is stressing mountain crops.', 'warning');
        } else if (gw > (profile && profile.waterPreference === 'dry' ? 0.85 : 0.9) && !assets.drip && !assets.rainwater) {
            p.soilHealth = Math.max(0, (p.soilHealth || 0) - 0.03);
            p.groundwater = Math.max(0, gw - 0.04);
            window.farmBase.showMessage('Too much irrigation without efficient systems is wasting precious melt water.', 'warning');
        } else {
            good = true;
        }
    } else if (action === 'fertilizer') {
        const type = window.farmBase.gameState.fertilizerType;
        if (type === 'natural') {
            let gain = 0.025;
            if (profile && profile.sensitivity === 'high') gain += 0.012;  // fruit trees & herbs like rich compost
            if (profile && profile.sensitivity === 'low') gain -= 0.007;
            p.soilHealth = Math.min(1, (p.soilHealth || 0) + gain);
            good = true;
        } else {
            let loss = 0.035;
            if (profile && profile.sensitivity === 'high') loss += 0.02;
            if (profile && profile.sensitivity === 'low') loss -= 0.01;
            p.soilHealth = Math.max(0, (p.soilHealth || 0) - loss);
            window.farmBase.gameState.practices.excessChemicalFertilizer = true;
            window.farmBase.showMessage('Heavy chemicals on shallow mountain soil are risky. Prefer organic mixes.', 'warning');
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
        advanceMountainGrowthStage(row, col, plotElement, 'sustainable');
    } else if (stage === 2 && score >= thresholds[1]) {
        advanceMountainGrowthStage(row, col, plotElement, 'sustainable');
    } else if (stage === 3 && score >= thresholds[2]) {
        advanceMountainGrowthStage(row, col, plotElement, 'sustainable');
    }
}

function addMountainHarvestEffect(plotElement) {
    for (let i = 0; i < 6; i++) {
        const sparkle = document.createElement('div');
        sparkle.className = 'mountain-harvest-sparkle';
        sparkle.style.position = 'absolute';
        sparkle.style.width = '6px';
        sparkle.style.height = '6px';
        sparkle.style.background = 'linear-gradient(45deg, #FFD700, #F0F8FF)';
        sparkle.style.borderRadius = '50%';
        sparkle.style.pointerEvents = 'none';
        sparkle.style.top = Math.random() * 100 + '%';
        sparkle.style.left = Math.random() * 100 + '%';
        sparkle.style.animation = 'mountainSparkle 2.5s ease-out forwards';
        plotElement.appendChild(sparkle);
        setTimeout(() => { if (sparkle.parentNode) sparkle.remove(); }, 2500);
    }
}

function triggerMountainSnowfall() {
    try {
        if (window.farmBase && window.farmBase.gameState && window.farmBase.gameState.params) {
            window.farmBase.gameState.params.weather = 'hail';
        }
    } catch (e) {}
    createSnowEffect();
}

function createSnowEffect() {
    const snowContainer = document.createElement('div');
    snowContainer.style.position = 'fixed';
    snowContainer.style.top = '0';
    snowContainer.style.left = '0';
    snowContainer.style.width = '100vw';
    snowContainer.style.height = '100vh';
    snowContainer.style.pointerEvents = 'none';
    snowContainer.style.zIndex = '500';

    for (let i = 0; i < 30; i++) {
        const snowflake = document.createElement('div');
        snowflake.style.position = 'absolute';
        snowflake.style.width = '4px';
        snowflake.style.height = '4px';
        snowflake.style.background = '#F0F8FF';
        snowflake.style.borderRadius = '50%';
        snowflake.style.left = Math.random() * 100 + '%';
        snowflake.style.top = '-10px';
        const duration = 3 + Math.random() * 2;
        const delay = Math.random() * 3;
        snowflake.style.animation = `snowfall ${duration}s linear infinite`;
        snowflake.style.animationDelay = `${delay}s`;
        snowContainer.appendChild(snowflake);
    }

    document.body.appendChild(snowContainer);
    setTimeout(() => { if (snowContainer.parentNode) snowContainer.remove(); }, 15000);
}

function canPlantAtAltitude(crop, altitude) {
    const altitudeTolerance = {
        buckwheat: 0.9,  // Very hardy, can grow at high altitude
        barley: 0.7,     // Hardy, good for mountain farming
        potato: 0.6,     // Moderately hardy
        herbs: 0.8,      // Alpine herbs are adapted to mountains
        rye: 0.8,        // Hardy grain
        oats: 0.5        // Less hardy, needs lower altitudes
    };
    
    return altitude <= (altitudeTolerance[crop] || 0.5);
}

function prepareMountainSoil(row, col, plotElement) {
    if (window.farmBase.gameState.resources.coins < 10) {
        window.farmBase.showMessage('Need ₹10 to prepare mountain soil!', 'error');
        return;
    }
    
    window.farmBase.gameState.resources.coins -= 10;
    window.farmBase.updateResourceDisplay();

    window.farmBase.setPlotState(row, col, { prepared: true });
    
    plotElement.classList.add('prepared');
    addSoilPreparationEffect(plotElement);
    window.farmBase.showMessage('Mountain soil prepared!', 'success');
}

function buildGreenhouse(row, col, plotElement) {
    const cost = 50;
    if (window.farmBase.gameState.resources.coins < cost) {
        window.farmBase.showMessage(`Need ₹${cost} to build greenhouse!`, 'error');
        return;
    }
    
    window.farmBase.gameState.resources.coins -= cost;
    window.farmBase.updateResourceDisplay();
    
    // Mark plot as having greenhouse
    window.farmBase.setPlotState(row, col, { greenhouse: true });
    
    plotElement.classList.add('greenhouse');
    addGreenhouseEffect(plotElement);
    window.farmBase.showMessage('Greenhouse built! Protection from harsh weather.', 'success');
}

function buildWindbreak(row, col, plotElement) {
    const cost = 25;
    if (window.farmBase.gameState.resources.coins < cost) {
        window.farmBase.showMessage(`Need ₹${cost} to build windbreak!`, 'error');
        return;
    }
    
    window.farmBase.gameState.resources.coins -= cost;
    window.farmBase.updateResourceDisplay();
    
    // Mark plot as having windbreak
    window.farmBase.setPlotState(row, col, { windbreak: true });
    
    plotElement.classList.add('windbreak');
    addWindbreakEffect(plotElement);
    window.farmBase.showMessage('Windbreak built! Protection from strong winds.', 'success');
}

function inspectMountainConditions(row, col, plotElement) {
    const altitude = getMountainAltitude(row);
    const plotState = window.farmBase.getPlotState(row, col);
    
    let conditions = [];
    conditions.push(`Altitude Level: ${Math.round(altitude * 100)}%`);
    conditions.push(`Temperature: ${Math.round(18 - altitude * 15)}°C`);
    conditions.push(`Wind Speed: ${Math.round(altitude * 40 + 10)} km/h`);
    
    if (plotState.greenhouse) conditions.push('🏠 Protected by greenhouse');
    if (plotState.windbreak) conditions.push('🌲 Protected by windbreak');
    if (plotState.prepared) conditions.push('🛠️ Soil prepared');
    
    window.farmBase.showMessage(conditions.join(' | '), 'info');
}

function updateMountainPlotVisual(row, col, plotElement) {
    const plotState = window.farmBase.getPlotState(row, col);

    // Remove any old crop overlays so we only ever see one crop image
    const existingOverlays = plotElement.querySelectorAll('.crop-overlay');
    existingOverlays.forEach(o => o.remove());
    const activeAssets = (plotState && plotState.assets) || {};
    plotElement.querySelectorAll('.asset-icon').forEach(iconEl => {
        const key = Array.from(iconEl.classList).find(c => c !== 'asset-icon');
        if (!key || !activeAssets[key]) {
            iconEl.remove();
        }
    });

    // Reset classes
    plotElement.classList.remove('has-crop', 'stage-1', 'stage-2', 'stage-3', 'stage-4', 'ready-harvest');

    // Always set the soil background for this mountain band
    if (row === 1) {
        plotElement.style.backgroundImage = 'url("assets/environment/plot-rocky.png")';
    } else if (row === 2) {
        plotElement.style.backgroundImage = 'url("assets/environment/plot-mountain.png")';
    } else {
        plotElement.style.backgroundImage = 'url("assets/environment/plot-fertile.png")';
    }
    plotElement.style.backgroundSize = 'cover';
    plotElement.style.backgroundPosition = 'center';

    if (plotState.crop) {
        plotElement.classList.add('has-crop');
        const stage = plotState.stage || 1;
        plotElement.classList.add('stage-' + stage);
        if (plotState.ready) {
            plotElement.classList.add('ready-harvest');
        }

        const cropOverlay = document.createElement('div');
        cropOverlay.className = 'crop-overlay crop-stage-' + stage;

        const cropImages = {
            buckwheat: 'assets/images/crops/mountain-buckwheat-stage-' + stage + '.png',
            mountain_potato: 'assets/images/crops/mountain-potato-stage-' + stage + '.png',
            mountain_apple: 'assets/images/crops/mountain-apple-stage-' + stage + '.png',
            alpine_herbs: 'assets/images/crops/alpine-herbs-stage-' + stage + '.png',
            peach: 'assets/images/crops/mountain-peach-stage-' + stage + '.png',
            green_peas: 'assets/images/crops/mountain-peas-stage-' + stage + '.png'
        };

        const imagePath = cropImages[plotState.crop];
        if (imagePath) {
            cropOverlay.style.backgroundImage = 'url("' + imagePath + '")';
            // Match plateau-style visual sizing: use contained images
            // and slightly smaller per-stage scale so mountain crops
            // feel a bit shorter than plateau.
            cropOverlay.style.backgroundSize = 'contain';
            cropOverlay.style.backgroundRepeat = 'no-repeat';
            cropOverlay.style.backgroundPosition = 'center';

            if (stage === 1) {
                cropOverlay.style.transform = 'scale(0.65)';
            } else if (stage === 2) {
                cropOverlay.style.transform = 'scale(0.8)';
            } else if (stage === 3) {
                cropOverlay.style.transform = 'scale(0.9)';
            } else if (stage === 4) {
                cropOverlay.style.transform = 'scale(0.95)';
            }
            plotElement.appendChild(cropOverlay);
        }
    }

    // Add special building effects
    if (plotState.greenhouse) {
        plotElement.classList.add('greenhouse');
    }
    if (plotState.windbreak) {
        plotElement.classList.add('windbreak');
    }
    if (plotState.prepared) {
        plotElement.classList.add('prepared');
    }
}

function updateMountainPlotVisuals() {
    const plots = document.querySelectorAll('.farming-plot');
    plots.forEach(plot => {
        const row = parseInt(plot.dataset.row);
        const col = parseInt(plot.dataset.col);
        updateMountainPlotVisual(row, col, plot);
    });
}

function addMountainPlantingEffect(plotElement, altitude) {
    // Different planting effect based on altitude
    const seedEffect = document.createElement('div');
    seedEffect.className = 'mountain-planting-effect';
    
    // Harsher conditions at higher altitude
    const effectIntensity = 1 - altitude * 0.5;
    
    seedEffect.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: ${15 + effectIntensity * 10}px;
        height: ${15 + effectIntensity * 10}px;
        background: radial-gradient(circle, #8B4513, #A0522D);
        border-radius: 50%;
        pointer-events: none;
        animation: mountainPlanting 2s ease-out forwards;
    `;
    
    plotElement.appendChild(seedEffect);
    
    setTimeout(() => {
        if (seedEffect.parentNode) {
            seedEffect.parentNode.removeChild(seedEffect);
        }
    }, 2000);
}

function addMountainHarvestEffect(plotElement) {
    // Create mountain harvest effect with snow sparkles
    for (let i = 0; i < 6; i++) {
        const sparkle = document.createElement('div');
        sparkle.className = 'mountain-harvest-sparkle';
        sparkle.style.cssText = `
            position: absolute;
            width: 6px;
            height: 6px;
            background: linear-gradient(45deg, #FFD700, #F0F8FF);
            border-radius: 50%;
            pointer-events: none;
            top: ${Math.random() * 100}%;
            left: ${Math.random() * 100}%;
            animation: mountainSparkle 2.5s ease-out forwards;
        `;
        
        plotElement.appendChild(sparkle);
        
        setTimeout(() => {
            if (sparkle.parentNode) {
                sparkle.parentNode.removeChild(sparkle);
            }
        }, 2500);
    }
}

function addSoilPreparationEffect(plotElement) {
    const prepEffect = document.createElement('div');
    prepEffect.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(45deg, 
            transparent 0%, 
            rgba(139, 69, 19, 0.3) 25%, 
            transparent 50%, 
            rgba(160, 82, 45, 0.3) 75%, 
            transparent 100%
        );
        pointer-events: none;
        animation: soilPrep 3s ease-out forwards;
    `;
    
    plotElement.appendChild(prepEffect);
    
    setTimeout(() => {
        if (prepEffect.parentNode) {
            prepEffect.parentNode.removeChild(prepEffect);
        }
    }, 3000);
}

function addGreenhouseEffect(plotElement) {
    const greenhouse = document.createElement('div');
    greenhouse.style.cssText = `
        position: absolute;
        top: -5px;
        left: -5px;
        right: -5px;
        bottom: -5px;
        border: 3px solid rgba(0, 255, 0, 0.6);
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.1);
        pointer-events: none;
        animation: greenhouseBuild 2s ease-out forwards;
    `;
    
    plotElement.appendChild(greenhouse);
}

function addWindbreakEffect(plotElement) {
    const windbreak = document.createElement('div');
    windbreak.style.cssText = `
        position: absolute;
        top: -3px;
        left: -8px;
        width: 6px;
        height: calc(100% + 6px);
        background: linear-gradient(to bottom, #228B22, #32CD32);
        border-radius: 3px;
        pointer-events: none;
        animation: windbreakBuild 1.5s ease-out forwards;
    `;
    
    plotElement.appendChild(windbreak);
}

function setupWeatherSystem() {
    // Simulate mountain weather patterns
    setInterval(() => {
        const weatherChance = Math.random();
        
        if (weatherChance < 0.05) {
            triggerSnowfall();
        } else if (weatherChance < 0.1) {
            triggerMountainWind();
        } else if (weatherChance < 0.15) {
            triggerSunnyWeather();
        }
    }, 20000); // Check every 20 seconds
}

function triggerSnowfall() {
    // Create snow effect
    createSnowEffect();
    
    // Temporarily reduce growth rates for unprotected crops
    Object.keys(window.farmBase.gameState.plots).forEach(plotKey => {
        const plot = window.farmBase.gameState.plots[plotKey];
        if (plot.crop && !plot.greenhouse) {
            plot.coldSlowed = true;
        }
    });
}

function triggerMountainWind() {
    // Add wind effect
    const windEffect = document.createElement('div');
    windEffect.className = 'mountain-wind';
    document.querySelector('#farming-area').appendChild(windEffect);
    
    setTimeout(() => {
        if (windEffect.parentNode) {
            windEffect.parentNode.removeChild(windEffect);
        }
    }, 5000);
}

function triggerSunnyWeather() {
    // Boost growth for all crops
    Object.keys(window.farmBase.gameState.plots).forEach(plotKey => {
        const plot = window.farmBase.gameState.plots[plotKey];
        if (plot.crop) {
            plot.sunBoosted = true;
        }
    });
}

function createSnowEffect() {
    const snowContainer = document.createElement('div');
    snowContainer.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        pointer-events: none;
        z-index: 500;
    `;
    
    // Create snowflakes
    for (let i = 0; i < 30; i++) {
        const snowflake = document.createElement('div');
        snowflake.style.cssText = `
            position: absolute;
            width: 4px;
            height: 4px;
            background: #F0F8FF;
            border-radius: 50%;
            left: ${Math.random() * 100}%;
            top: -10px;
            animation: snowfall ${3 + Math.random() * 2}s linear infinite;
            animation-delay: ${Math.random() * 3}s;
        `;
        snowContainer.appendChild(snowflake);
    }
    
    document.body.appendChild(snowContainer);
    
    // Remove snow effect after 15 seconds
    setTimeout(() => {
        if (snowContainer.parentNode) {
            snowContainer.parentNode.removeChild(snowContainer);
        }
    }, 15000);
}

function setupAltitudeEffects() {
    // Modify growth rates based on altitude
    const originalUpdateCropGrowth = window.farmBase.updateCropGrowth;
    
    window.farmBase.updateCropGrowth = function() {
        Object.keys(window.farmBase.gameState.plots).forEach(plotKey => {
            const [row] = plotKey.split('-').map(Number);
            const plot = window.farmBase.gameState.plots[plotKey];
            
            if (plot.crop) {
                const altitude = getMountainAltitude(row);
                
                // Higher altitude = slower growth unless protected
                if (!plot.greenhouse && !plot.windbreak) {
                    plot.altitudeSlowdown = altitude * 0.5;
                }
            }
        });
        
        // Call original function
        originalUpdateCropGrowth.call(this);
    };
}

// Add CSS animations for mountain effects
const style = document.createElement('style');
style.textContent = `
    @keyframes mountainPlanting {
        0% { opacity: 1; transform: translate(-50%, -50%) scale(1) rotate(0deg); }
        50% { transform: translate(-50%, -50%) scale(1.3) rotate(180deg); }
        100% { opacity: 0; transform: translate(-50%, -50%) scale(0) rotate(360deg); }
    }
    
    @keyframes mountainSparkle {
        0% { opacity: 1; transform: scale(0) rotate(0deg); }
        50% { opacity: 1; transform: scale(1.5) rotate(180deg); }
        100% { opacity: 0; transform: scale(0) rotate(360deg); }
    }
    
    @keyframes soilPrep {
        0% { opacity: 0; }
        50% { opacity: 0.8; }
        100% { opacity: 0; }
    }
    
    @keyframes greenhouseBuild {
        0% { opacity: 0; transform: scale(0.5); }
        100% { opacity: 1; transform: scale(1); }
    }
    
    @keyframes windbreakBuild {
        0% { opacity: 0; height: 0; }
        100% { opacity: 1; height: calc(100% + 6px); }
    }
    
    @keyframes snowfall {
        to { transform: translateY(100vh) rotate(360deg); }
    }
    
    .farming-plot.prepared {
        border: 2px solid rgba(139, 69, 19, 0.5);
    }
    
    .farming-plot.greenhouse {
        box-shadow: 0 0 15px rgba(0, 255, 0, 0.3);
    }
    
    .farming-plot.windbreak {
        border-left: 4px solid #228B22;
    }
`;

document.head.appendChild(style);

// Mountain sustainable asset helpers
function placeSustainableAssetMountain(row, col, plotElement, key) {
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
    window.farmBase.showMessage('Installed ' + label + ' on this mountain plot.', 'success');
    evaluateMountainSustainableStep(row, col, plotElement, 'asset', { key });
}

function removeOneAssetMountain(row, col, plotElement) {
    const state = window.farmBase.getPlotState(row, col);
    if (!state || !state.assets) {
        window.farmBase.showMessage('No assets installed here.', 'info');
        return;
    }
    const keys = ['drip','rainwater','compost','mulch','solar','wind','biogas','trees'];
    const toRemove = keys.find(k => !!state.assets[k]);
    if (!toRemove) { window.farmBase.showMessage('No assets installed here.', 'info'); return; }
    const ok = window.farmBase.setPlotAsset(row, col, toRemove, false);
    if (!ok) return;
    const prev = plotElement.querySelector('.asset-icon.' + toRemove);
    if (prev) prev.remove();
    window.farmBase.showMessage('Removed ' + toRemove + ' and returned to inventory.', 'success');
}