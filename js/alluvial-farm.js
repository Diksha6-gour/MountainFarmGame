// Alluvial Farm specific functionality with landscape view interactions

document.addEventListener('DOMContentLoaded', function() {
    // Keep existing alluvial progress between visits; full resets are now
    // handled via the shared Reset Plots button and farmBase helpers.

    try {
        if (window.farmBase && typeof window.farmBase.setSoilType === 'function') {
            window.farmBase.setSoilType('alluvial');
        }
    } catch (e) {
        console.warn('Could not set soil type for alluvial', e);
    }

    // Buy item selection logic
    let selectedBuyItem = 'seeds';
    const buyItemBtns = document.querySelectorAll('.buy-item-btn');
    buyItemBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            buyItemBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedBuyItem = btn.getAttribute('data-item');
        });
    });
    // Set default active
    if (buyItemBtns.length) buyItemBtns[0].classList.add('active');

    // Sell item selection logic
    let selectedSellItem = 'rice';
    const sellItemBtns = document.querySelectorAll('.sell-item-btn');
    sellItemBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            sellItemBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedSellItem = btn.getAttribute('data-item');
        });
    });
    // Set default active
    if (sellItemBtns.length) sellItemBtns[0].classList.add('active');
    // Sell channel selection logic
    let selectedSellChannel = 'local-market';
    const channelBtns = document.querySelectorAll('.sell-channel-btn');
    channelBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            channelBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedSellChannel = btn.getAttribute('data-channel');
        });
    });
    // Set default active
    if (channelBtns.length) channelBtns[0].classList.add('active');
    // ...existing code...
    // ...existing code...
    
    // Initialize specific alluvial farm features
    setupLandscapePlots();
    setupRiverInteractions();
    setupWeatherEffects();
    
    // Override base plot visual updates
    window.farmBase.updatePlotVisuals = updateAlluvialPlotVisuals;
    // Take over base growth so this page uses a fixed 15s growth flow
    window.farmBase.disableBaseGrowth = true;
    // Local parameter tick so UI moves when base growth loop is disabled
    setInterval(() => {
        try {
            const p = window.farmBase.gameState.params;
            // For now, avoid passive groundwater decay to prevent it dropping to 0 too quickly
            p.groundwater = Math.max(0, Math.min(1, p.groundwater));
            window.farmBase.updateParametersUI();
            window.farmBase.saveGameState && window.farmBase.saveGameState();
        } catch(e) {}
    }, 4000);

    // Ensure Plant is the default selected tool for this page regardless of saved state
    try {
        window.farmBase.gameState.selectedTool = 'plant';
        // Sync UI active state with selected tool
        const toolBtns = document.querySelectorAll('.tool-btn');
        toolBtns.forEach(b => b.classList.remove('active'));
        const plantBtn = document.querySelector('.tool-btn[data-tool="plant"]');
        if (plantBtn) plantBtn.classList.add('active');
        if (typeof updateCursor === 'function') updateCursor();
        console.log('🔧 Forced selected tool to plant on load');
    } catch (e) {
        console.warn('Could not sync default tool:', e);
    }

    // Wire the alluvial reset button to the shared clear helper so that
    // resets behave the same as on other soils.
    try {
        const resetBtn = document.getElementById('reset-plots-btn');
        if (resetBtn && window.farmBase && typeof window.farmBase.clearAllPlotsForCurrentPage === 'function') {
            resetBtn.addEventListener('click', function() {
                window.farmBase.clearAllPlotsForCurrentPage();
            });
        }
    } catch (e) {
        console.warn('Could not wire alluvial reset button:', e);
    }

    // Keep shared watering logic so water and groundwater behavior stay realistic.

    // Defensive: delegate tool and crop selection to ensure state updates
    document.body.addEventListener('click', function(ev) {
        const toolBtn = ev.target.closest && ev.target.closest('.tool-btn');
        if (toolBtn) {
            const tool = toolBtn.getAttribute('data-tool');
            if (tool) {
                // Map fertilizer-specific buttons to the generic fertilizer tool and set type
                if (tool === 'natural-fert') {
                    if (window.farmBase && typeof window.farmBase.setFertilizerType === 'function') {
                        window.farmBase.setFertilizerType('natural');
                    }
                    window.farmBase.gameState.selectedTool = 'fertilizer';
                } else if (tool === 'nitrogen' || tool === 'phosphorus' || tool === 'potassium') {
                    if (window.farmBase && typeof window.farmBase.setFertilizerType === 'function') {
                        window.farmBase.setFertilizerType('artificial');
                    }
                    window.farmBase.gameState.selectedTool = 'fertilizer';
                } else {
                    window.farmBase.gameState.selectedTool = tool;
                }
                document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
                toolBtn.classList.add('active');
                if (typeof updateCursor === 'function') updateCursor();
                console.log('🛠️ (delegated) Selected tool:', tool);
            }
        }
        const cropOption = ev.target.closest && ev.target.closest('.crop-option');
        if (cropOption) {
            const crop = cropOption.getAttribute('data-crop');
            if (crop) {
                window.farmBase.gameState.selectedCrop = crop;
                document.querySelectorAll('.crop-option').forEach(o => o.classList.remove('active'));
                cropOption.classList.add('active');
                console.log('🌾 (delegated) Selected crop:', crop);
                renderSelectedCropDetails();
                // Show one-time care hint for the selected crop
                try {
                    if (typeof showCropCareHint === 'function') {
                        showCropCareHint(crop);
                    }
                } catch (e) {}
                // Hard-mode hint on selection: preview suitability
                try {
                    const el = document.querySelector('.farming-plot');
                    if (el && typeof window.farmBase.evaluateCropSuitability === 'function') {
                        const r = parseInt(el.getAttribute('data-row')||'1');
                        const c = parseInt(el.getAttribute('data-col')||'1');
                        const evres = window.farmBase.evaluateCropSuitability(crop, r, c);
                        if (!evres.allowed) {
                            window.farmBase.showMessage(evres.reasons && evres.reasons[0] ? evres.reasons[0] : 'Currently unsuitable to plant ' + crop + '.', 'warning');
                        } else if (evres.penalty < 0.95) {
                            const pct = Math.round((1-evres.penalty)*100);
                            window.farmBase.showMessage('Conditions marginal for ' + crop + ' (≈ -' + pct + '% yield).', 'info');
                        }
                    }
                } catch(e) {}
            }
        }
    });
    // initial details render
    renderSelectedCropDetails();

    // Initialize icon tabs and proactive mentor recommendations
    setupIconTabs();
    renderMentorRecommendations();
    // Refresh mentor recommendations periodically as conditions change
    setInterval(renderMentorRecommendations, 6000);


    // Advanced Buy/Sell logic
    const buyBtn = document.getElementById('buy-btn');
    const sellBtn = document.getElementById('sell-btn');
    const buyItem = document.getElementById('buy-item');
    const buyQty = document.getElementById('buy-qty');
    const sellItem = document.getElementById('sell-item');
    const sellQty = document.getElementById('sell-qty');
    const sellChannel = document.getElementById('sell-channel');
    const buySellMsg = document.getElementById('buy-sell-message');
    const yieldMeter = document.getElementById('yield-meter');
    const qualityMeter = document.getElementById('quality-meter');
    const yieldValue = document.getElementById('yield-value');
    const qualityValue = document.getElementById('quality-value');

    // Legacy inline market widgets are optional. If they are not present on the
    // page, skip this block so shared farm inventory is not polluted.
    const hasInlineMarket = !!(buyBtn && sellBtn && buyQty && sellQty && buySellMsg);
    if (hasInlineMarket) {
        const gameState = window.farmBase && window.farmBase.gameState ? window.farmBase.gameState : {};
        if (gameState.yield === undefined) gameState.yield = 70;
        if (gameState.quality === undefined) gameState.quality = 80;

        function updateMeters() {
            if (yieldMeter) yieldMeter.value = gameState.yield;
            if (yieldValue) yieldValue.textContent = gameState.yield;
            if (qualityMeter) qualityMeter.value = gameState.quality;
            if (qualityValue) qualityValue.textContent = gameState.quality;
        }

        buyBtn.addEventListener('click', function() {
            const item = selectedBuyItem;
            const qty = parseInt(buyQty.value, 10);
            if (!item || qty < 1) return;
            buySellMsg.textContent = 'Use the full Marketplace page to buy seeds and assets.';
            updateMeters();
        });

        sellBtn.addEventListener('click', function() {
            const crop = selectedSellItem;
            const qty = parseInt(sellQty.value, 10);
            const channel = selectedSellChannel;
            if (!crop || qty < 1 || !channel) return;
            buySellMsg.textContent = 'Use Marketplace Storage & Sales for selling and storage.';
            updateMeters();
        });

        updateMeters();
    }
});

function setupLandscapePlots() {
    const farmingPlots = document.querySelectorAll('.farming-plot');
    
    farmingPlots.forEach(plot => {
        const row = parseInt(plot.dataset.row);
        const col = parseInt(plot.dataset.col);
        
        // Add click handler for plot interactions
        plot.addEventListener('click', function(e) {
            e.preventDefault();
            handlePlotClick(row, col, plot);
        });
        
        // Add hover effects
        plot.addEventListener('mouseenter', function() {
            if (!plot.classList.contains('has-crop')) {
                plot.style.filter = 'brightness(1.2) contrast(1.1)';
            }
        });
        
        plot.addEventListener('mouseleave', function() {
            plot.style.filter = '';
        });
        
        // Initialize plot visual state
        updatePlotVisual(row, col, plot);
    });
}

// Hard reset of all alluvial plots and sustainable assets to a clean default state
function resetAlluvialFarm() {
    // Clear base farm plots (farmBase)
    if (window.farmBase && typeof window.farmBase.setPlotState === 'function') {
        const plots = document.querySelectorAll('.farming-plot');
        plots.forEach(plot => {
            const row = parseInt(plot.getAttribute('data-row') || '0', 10);
            const col = parseInt(plot.getAttribute('data-col') || '0', 10);
            if (!row || !col) return;

            window.farmBase.setPlotState(row, col, {
                crop: null,
                stage: 0,
                plantedTime: null,
                watered: false,
                ready: false,
                assets: {},
                growthPaused: true,
                suitabilityPenalty: 1.0
            });

            // Strip any existing visuals on the tile
            plot.classList.remove('has-crop', 'stage-1', 'stage-2', 'stage-3', 'stage-4', 'ready-harvest', 'watered', 'ready-glow');
            plot.querySelectorAll('.crop-overlay, .asset-icon, .harvest-ready-icon, .water-effect-overlay, .growth-sparkle').forEach(el => el.remove());
        });

        // Remove any intersection hubs between plots
        document.querySelectorAll('.intersection-asset').forEach(el => el.remove());

        if (typeof window.farmBase.updatePlotVisuals === 'function') {
            window.farmBase.updatePlotVisuals();
        }
    }

    // Top up shared sustainable asset inventory to at least the default counts
    if (window.farmBase && window.farmBase.gameState) {
        const baseDefaults = { compost: 4, drip: 4, rainwater: 4, mulch: 8, solar: 6, wind: 6, biogas: 6, trees: 6 };
        const sa = window.farmBase.gameState.sustainableAssets || {};
        Object.keys(baseDefaults).forEach(key => {
            if (typeof sa[key] !== 'number' || sa[key] < baseDefaults[key]) {
                sa[key] = baseDefaults[key];
            }
        });
        window.farmBase.gameState.sustainableAssets = sa;
        // Ensure water resource is not starting at zero
        if (window.farmBase.gameState.resources) {
            const r = window.farmBase.gameState.resources;
            if (!r.water || r.water < 60) {
                r.water = 95;
            }
        }
        if (typeof window.farmBase.updateAssetBadges === 'function') {
            window.farmBase.updateAssetBadges();
        }
        if (typeof window.farmBase.saveGameState === 'function') {
            window.farmBase.saveGameState();
        }
    }

    // Reset the overlay alluvial GameState plots and installed assets back to defaults
    if (window.gameState && window.gameState.state) {
        window.gameState.state.plots = {};
        window.gameState.state.installedAssets = {
            compost: [],
            mulch: [],
            drip: [],
            rainwater: [],
            solar: [],
            wind: [],
            biogas: [],
            trees: []
        };

        const overlayDefaults = { compost: 5, mulch: 5, drip: 5, rainwater: 5, solar: 5, wind: 5, biogas: 5, trees: 5 };
        const sa2 = window.gameState.state.sustainableAssets || {};
        Object.keys(overlayDefaults).forEach(key => {
            sa2[key] = overlayDefaults[key];
        });
        window.gameState.state.sustainableAssets = sa2;

        // Ensure overlay water resource is healthy so the header does not show 0
        if (!window.gameState.state.resources) {
            window.gameState.state.resources = { seeds: 1000, coins: 50, water: 95 };
        } else if (!window.gameState.state.resources.water || window.gameState.state.resources.water < 60) {
            window.gameState.state.resources.water = 95;
        }

        if (typeof window.gameState.saveState === 'function') {
            window.gameState.saveState();
        }
        if (typeof window.gameState.updateUI === 'function') {
            window.gameState.updateUI();
        }
    }

    if (window.farmBase && typeof window.farmBase.showMessage === 'function') {
        window.farmBase.showMessage('Alluvial plots reset. Select a crop, then use Water and sustainable assets on that tile to grow it to harvest.', 'info');
    }
}

function handlePlotClick(row, col, plotElement) {
    const plotState = window.farmBase.getPlotState(row, col);
    const tool = window.farmBase.gameState.selectedTool;
    const crop = window.farmBase.gameState.selectedCrop;
    console.log('🖱️ Plot click at', row, col, 'with tool:', tool, 'crop:', crop);
    // Update sidebar growth instructions for this specific plot
    try {
        if (typeof updateGrowthInstructions === 'function') {
            updateGrowthInstructions(row, col);
        }
    } catch (e) {}
    
    switch(tool) {
        case 'canal':
            // Placeholder: canal building coming soon
            window.farmBase.showMessage('Canal building coming soon. Use 🌱 to plant or 💧 to water.', 'info');
            break;
            
        case 'plant':
            // Immediate planting: plant first, then show AI probability as feedback
            if (!plotState.crop) {
                console.log('🌱 Planting immediately:', crop, 'at', row, col);
                if (window.farmBase.plantCrop(row, col, crop)) {
                    addSeedDropAnimation(plotElement, crop);
                    updatePlotVisual(row, col, plotElement);
                    startGrowthTimer(row, col, plotElement);
                    // After planting, give clear guidance on how to grow this crop to harvest
                    try {
                        if (typeof showPlantingGuide === 'function') {
                            showPlantingGuide(crop);
                        }
                    } catch (e) {}
                    // Fetch probability asynchronously and inform player
                    window.farmBase.getProbability(crop, row, col).then(prob => {
                        if (prob < 0.5) {
                            window.farmBase.showMessage('Heads up: success probability is only ' + Math.round(prob*100) + '%. Improve practices or weather.', 'warning');
                        }
                    }).catch(()=>{});
                }
            } else if (plotState.ready) {
                // Do NOT auto-harvest on Plant tool; prompt user to use Harvest tool
                window.farmBase.showMessage('Crop is ready! Switch to Harvest (🌾) to collect.', 'info');
            } else {
                window.farmBase.showMessage('This plot already has crops growing!', 'warning');
            }
            break;
        case 'asset-compost':
            placeSustainableAsset(row, col, plotElement, 'compost');
            break;
        case 'asset-drip':
            placeSustainableAsset(row, col, plotElement, 'drip');
            break;
        case 'asset-rainwater':
            placeSustainableAsset(row, col, plotElement, 'rainwater');
            break;
        case 'asset-mulch':
            placeSustainableAsset(row, col, plotElement, 'mulch');
            break;
        case 'asset-solar':
            placeSustainableAsset(row, col, plotElement, 'solar');
            break;
        case 'asset-wind':
            placeSustainableAsset(row, col, plotElement, 'wind');
            break;
        case 'asset-biogas':
            placeSustainableAsset(row, col, plotElement, 'biogas');
            break;
        case 'asset-trees':
            placeSustainableAsset(row, col, plotElement, 'trees');
            break;
        case 'asset-remove':
            removeOneAsset(row, col, plotElement);
            break;
            
        case 'water':
            // Watering tool
            if (plotState.crop) {
                if (window.farmBase.waterPlot(row, col)) {
                    addWaterEffect(plotElement);
                    // Mark plot as watered and advance growth by one stage immediately (if it matches the crop plan)
                    plotState.watered = true;
                    try {
                        if (typeof nudgeGrowth === 'function') {
                            nudgeGrowth(row, col, plotElement, 'water');
                        } else {
                            updatePlotVisual(row, col, plotElement);
                        }
                    } catch (e) {
                        updatePlotVisual(row, col, plotElement);
                    }
                }
            } else {
                window.farmBase.showMessage('Plant something first!', 'warning');
            }
            break;
        
        case 'fertilizer':
            // Fertilizer tool speeds growth visually and gives feedback
            if (plotState.crop) {
                applyFertilizerEffect(row, col, plotElement);
                // Fertilizer resumes growth
                plotState.growthPaused = false;
                window.farmBase.showMessage('Fertilizer applied! Crop will grow faster.', 'success');
            } else {
                window.farmBase.showMessage('Plant something first!', 'warning');
            }
            break;
            
        case 'harvest':
            // Harvesting tool
            if (plotState.crop && plotState.ready) {
                if (window.farmBase.harvestCrop(row, col)) {
                    updatePlotVisual(row, col, plotElement);
                    // Add simple harvest feedback
                    plotElement.style.filter = 'brightness(1.5)';
                    setTimeout(() => plotElement.style.filter = '', 500);
                }
            } else if (plotState.crop) {
                window.farmBase.showMessage('Crop is not ready for harvest yet!', 'warning');
            } else {
                window.farmBase.showMessage('Nothing to harvest here!', 'warning');
            }
            break;
    }
}

function updatePlotVisual(row, col, plotElement) {
    const plotState = window.farmBase.getPlotState(row, col);
    
    // Clear existing crop overlays
    const existingOverlays = plotElement.querySelectorAll('.crop-overlay');
    existingOverlays.forEach(overlay => overlay.remove());
    const activeAssets = (plotState && plotState.assets) || {};
    plotElement.querySelectorAll('.asset-icon').forEach(iconEl => {
        const key = Array.from(iconEl.classList).find(c => c !== 'asset-icon');
        if (!key || !activeAssets[key]) {
            iconEl.remove();
        }
    });
    
    // Reset classes
    plotElement.classList.remove('has-crop', 'stage-1', 'stage-2', 'stage-3', 'stage-4', 'ready-harvest');
    
    if (plotState.crop) {
        plotElement.classList.add('has-crop');
        plotElement.classList.add('stage-' + plotState.stage);
        
        if (plotState.ready) {
            plotElement.classList.add('ready-harvest');
        }
        
        // Create crop overlay
        const cropOverlay = document.createElement('div');
        cropOverlay.className = 'crop-overlay crop-stage-' + plotState.stage;
        
        // Set crop image based on type and stage
            const cropImages = {
                rice: 'assets/images/crops/rice-stage-' + plotState.stage + '.png',
                maize: 'assets/images/crops/maize-stage-' + plotState.stage + '.png', // if you later rename to corn, we can map or alias
                wheat: 'assets/images/crops/wheat-stage-' + plotState.stage + '.png',
                potato: 'assets/images/crops/potato-stage-' + plotState.stage + '.png',
                tea: 'assets/images/crops/tea-stage-' + plotState.stage + '.png'
            };
        
        const imagePath = cropImages[plotState.crop];
        console.log('🎨 Rendering crop:', plotState.crop, 'Stage:', plotState.stage, 'Path:', imagePath);
        
        if (imagePath) {
            // Show fewer but much larger plants so growth feels prominent
            const images = [imagePath, imagePath];
            cropOverlay.style.backgroundImage = images.map(p => 'url("' + p + '")').join(', ');
            const unit = '85%';
            const positions = [
                '20% 40%',
                '70% 45%'
            ];
            cropOverlay.style.backgroundSize = Array(images.length).fill(unit + ' ' + unit).join(', ');
            cropOverlay.style.backgroundRepeat = 'no-repeat';
            cropOverlay.style.backgroundPosition = positions.join(', ');
            // Let the overlay fully fill the tile while leaving corners for asset icons
            cropOverlay.style.top = '0';
            cropOverlay.style.left = '0';
            cropOverlay.style.width = '100%';
            cropOverlay.style.height = '100%';
            plotElement.appendChild(cropOverlay);
        }
    }
    
    // Add watered effect if plot is watered
    if (plotState.watered) {
        plotElement.classList.add('watered');
        // Remove watered state after some time for visual feedback
        setTimeout(() => {
            plotElement.classList.remove('watered');
        }, 5000);
    }
}

function updateAlluvialPlotVisuals() {
    const plots = document.querySelectorAll('.farming-plot');
    plots.forEach(plot => {
        const row = parseInt(plot.dataset.row);
        const col = parseInt(plot.dataset.col);
        updatePlotVisual(row, col, plot);
    });
}

// Show per-plot growth plan and next steps in the right sidebar
function updateGrowthInstructions(row, col) {
    if (window.farmBase && typeof window.farmBase.updateGrowthInstructions === 'function') {
        window.farmBase.updateGrowthInstructions(row, col);
    }
}

// Icon tab toggling for right sidebar sections
function setupIconTabs() {
    const tabs = Array.from(document.querySelectorAll('.icon-tab'));
    const sections = Array.from(document.querySelectorAll('.tabbed-section'));
    if (tabs.length === 0 || sections.length === 0) return;

    const show = (targetId) => {
        sections.forEach(sec => {
            if (!sec.id) return;
            if (sec.id === targetId) sec.classList.remove('hidden-section');
            else sec.classList.add('hidden-section');
        });
        tabs.forEach(t => t.classList.toggle('active', t.dataset.target === targetId));
    };

    tabs.forEach(tab => {
        tab.addEventListener('click', () => show(tab.dataset.target));
    });

    // Ensure default visible section matches the active tab, fallback to crop details
    const active = tabs.find(t => t.classList.contains('active'));
    show(active ? active.dataset.target : 'sec-crop');
}

// Proactive mentor recommendations based on current state
function renderMentorRecommendations() {
    const box = document.getElementById('mentor-recos');
    if (!box || !window.farmBase || !window.farmBase.gameState) return;
    const gs = window.farmBase.gameState;
    const p = gs.params || {};
    const recos = [];

    // Water guidance
    if (p.groundwater != null && p.groundwater < 0.4) {
        recos.push('Groundwater is low – install drip irrigation or a rainwater tank; avoid overwatering.');
    } else if (p.groundwater != null && p.groundwater > 0.85) {
        recos.push('High water levels – monitor for waterlogging; prefer short, moderate‑water crops.');
    }

    // Soil health & fertilizer
    if (p.soilHealth != null && p.soilHealth < 0.5) {
        recos.push('Soil health is declining – apply compost and add crop residues after harvest.');
    }
    if (gs.practices && gs.practices.excessChemicalFertilizer) {
        recos.push('Reduce chemical fertilizer use; switch to natural inputs to recover soil health.');
    }

    // pH targeting
    const ph = p.ph;
    const crop = gs.selectedCrop;
    if (typeof ph === 'number' && (ph < 6.0 || ph > 7.0)) {
        recos.push('Soil pH is suboptimal – compost helps buffer toward ~6.5.');
    }
    if (crop === 'tea' && typeof ph === 'number' && (ph > 5.5)) {
        recos.push('Tea prefers acidic soil (pH 4.5–5.5) – consider amending or choose a crop suited to current pH.');
    }

    // Weather
    if (p.weather === 'drought') {
        recos.push('Drought conditions – prioritize maize or short‑duration crops, use mulching and drip.');
    } else if (p.weather === 'flood') {
        recos.push('Flood risk – build drainage, avoid overwatering, and plant tolerant varieties if available.');
    }

    // Storage suggestion if inventory exists
    const inv = gs.inventory || {};
    const invHas = Object.keys(inv).some(k => (inv[k] || 0) > 0);
    if (invHas) {
        recos.push('You have harvest in inventory – consider storing cereals in the silo or selling at current prices.');
    }

    // Asset availability hints
    const sa = gs.sustainableAssets || {};
    if ((sa.drip|0) > 0 && (sa.rainwater|0) > 0 && p.groundwater < 0.6) {
        recos.push('Install available drip/rainwater units on key plots to save water.');
    }

    // Fallback tip
    if (recos.length === 0) recos.push('Keep balancing water, soil health, and pH; rotate crops and use compost regularly.');

    box.innerHTML = recos.slice(0, 3).map(r => '<div>• ' + r + '</div>').join('');
}

// Animation Functions
function addSeedDropAnimation(plotElement, cropType) {
    // Create seed animation element
    const seedAnimation = document.createElement('div');
    seedAnimation.className = 'seed-drop-animation';
    
    // Set seed image based on crop type
    const seedImages = {
        potato: 'assets/images/ui/seeds/potato.png',
        rice: 'assets/images/ui/seeds/rice.png',
        maize: 'assets/images/ui/seeds/maize.png',
        wheat: 'assets/images/ui/seeds/wheat.png'
    };
    
    // Set styles individually
    seedAnimation.style.position = 'absolute';
    seedAnimation.style.top = '-20px';
    seedAnimation.style.left = '50%';
    seedAnimation.style.transform = 'translateX(-50%)';
    seedAnimation.style.width = '20px';
    seedAnimation.style.height = '20px';
    seedAnimation.style.backgroundImage = 'url("' + (seedImages[cropType] || seedImages.potato) + '")';
    seedAnimation.style.backgroundSize = 'contain';
    seedAnimation.style.backgroundRepeat = 'no-repeat';
    seedAnimation.style.backgroundPosition = 'center';
    seedAnimation.style.zIndex = '100';
    seedAnimation.style.animation = 'seedDrop 1s ease-in forwards';
    
    plotElement.appendChild(seedAnimation);
    
    // Remove animation element after completion
    setTimeout(() => {
        if (seedAnimation.parentNode) {
            seedAnimation.remove();
        }
    }, 1000);
}

function addWaterDropAnimation(plotElement) {
    // Create multiple water drops for realistic effect
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            const waterDrop = document.createElement('div');
            waterDrop.className = 'water-drop-animation';
            
            // Set styles individually
            waterDrop.style.position = 'absolute';
            waterDrop.style.top = '-10px';
            waterDrop.style.left = (20 + Math.random() * 60) + '%';
            waterDrop.style.width = '8px';
            waterDrop.style.height = '12px';
            waterDrop.style.background = 'linear-gradient(180deg, #87CEEB, #4169E1)';
            waterDrop.style.borderRadius = '50% 50% 50% 50% / 60% 60% 40% 40%';
            waterDrop.style.zIndex = '100';
            waterDrop.style.animation = 'waterDrop 0.8s ease-in forwards';
            
            plotElement.appendChild(waterDrop);
            
            // Add splash effect when drop hits
            setTimeout(() => {
                const splash = document.createElement('div');
                splash.className = 'water-splash-effect';
                splash.style.position = 'absolute';
                splash.style.top = '80%';
                splash.style.left = (20 + Math.random() * 60) + '%';
                splash.style.width = '30px';
                splash.style.height = '30px';
                splash.style.backgroundImage = 'url("assets/images/effects/water-splash.png")';
                splash.style.backgroundSize = 'contain';
                splash.style.backgroundRepeat = 'no-repeat';
                splash.style.backgroundPosition = 'center';
                splash.style.zIndex = '99';
                splash.style.animation = 'splashEffect 0.6s ease-out forwards';
                
                plotElement.appendChild(splash);
                
                setTimeout(() => {
                    if (splash.parentNode) splash.remove();
                }, 600);
            }, 700);
            
            setTimeout(() => {
                if (waterDrop.parentNode) {
                    waterDrop.remove();
                }
            }, 800);
        }, i * 150);
    }
}

function startGrowthTimer(row, col, plotElement) {
    const plotState = window.farmBase.getPlotState(row, col);
    if (!plotState.crop) return;
    
    console.log('🌱 Initialized growth for ' + plotState.crop + ' at (' + row + ',' + col + ')');
    // Action-driven growth: stage 1 is planting; further stages happen
    // immediately when the player waters or uses sustainable practices.
    plotState.stage = 1;
    plotState.ready = false;
    plotState.growthPaused = false;
    plotState.lastGrowthCheck = Date.now();
    updatePlotVisual(row, col, plotElement);
}

// Check if growth conditions are met for a specific crop
function checkGrowthConditions(row, col, plotState) {
    const params = window.farmBase.gameState.params;
    const assets = plotState.assets || {};
    const crop = plotState.crop;

    // Shared agronomy gate: if core parameters are unsuitable, do not advance.
    if (window.farmBase.canAdvanceCropForCurrentConditions) {
        const gate = window.farmBase.canAdvanceCropForCurrentConditions(crop, row, col);
        if (!gate.ok) {
            window.farmBase.showMessage(gate.message, 'warning');
            return false;
        }
    }
    
    // Different crops have different requirements
    const cropRequirements = {
        rice: {
            minWater: 0.6,        // High water requirement
            minSoilHealth: 0.5,
            preferredPH: [6.0, 7.0],
            benefitsFrom: ['drip', 'rainwater']
        },
        maize: {
            minWater: 0.4,        // Moderate water requirement
            minSoilHealth: 0.5,
            preferredPH: [5.5, 7.5],
            benefitsFrom: ['mulch', 'compost']
        },
        wheat: {
            minWater: 0.45,       // Moderate water requirement
            minSoilHealth: 0.55,
            preferredPH: [6.0, 7.5],
            benefitsFrom: ['compost', 'drip']
        },
        potato: {
            minWater: 0.5,        // Moderate-high water requirement
            minSoilHealth: 0.5,
            preferredPH: [5.0, 6.5],
            benefitsFrom: ['mulch', 'compost', 'drip']
        },
        tea: {
            minWater: 0.6,        // High water requirement
            minSoilHealth: 0.6,
            preferredPH: [4.5, 5.5], // Acidic soil preference
            benefitsFrom: ['mulch', 'drip', 'compost']
        }
    };
    
    const requirements = cropRequirements[crop] || cropRequirements.wheat;

    // If conditions fail, collect a clear agronomy hint
    const reasons = [];

    // Check water level and sustainable compensation
    if (params.groundwater < requirements.minWater) {
        const hasBeneficialAsset = requirements.benefitsFrom.some(asset => assets[asset]);
        if (!hasBeneficialAsset) {
            if (crop === 'rice') {
                reasons.push('Rice needs high water plus drip irrigation or a rainwater tank on this plot.');
            } else if (crop === 'tea') {
                reasons.push('Tea prefers consistently moist soil – add mulch and drip or rainwater harvesting.');
            } else {
                reasons.push(`${toTitle(crop)} is struggling in low water – install drip or rainwater harvesting here.`);
            }
        }
    }

    // Check soil health with compost support
    if (params.soilHealth < requirements.minSoilHealth && !assets.compost) {
        reasons.push(`${toTitle(crop)} needs better soil health – install a compost pit on this plot.`);
    }

    // pH guidance (without hard blocking here; suitability rules already gate extremes)
    const ph = typeof params.ph === 'number' ? params.ph : 6.5;
    const [phMin, phMax] = requirements.preferredPH;
    if (ph < phMin || ph > phMax) {
        if (crop === 'tea') {
            reasons.push('Tea prefers acidic soil (pH 4.5–5.5). Use compost and avoid excess chemicals.');
        } else {
            reasons.push(`${toTitle(crop)} prefers pH between ${phMin.toFixed(1)} and ${phMax.toFixed(1)}. Compost slowly buffers pH.`);
        }
    }

    if (reasons.length) {
        // Show only the first reason as an on-screen notification; others appear in the console
        window.farmBase.showMessage(reasons[0], 'warning');
        if (reasons.length > 1) {
            console.log('Growth blocked for', crop, 'due to:', reasons);
        }
        return false;
    }

    return true;
}

// Update soil quality based on planted crops and practices
function updateSoilQuality(row, col, plotState) {
    const params = window.farmBase.gameState.params;
    const assets = plotState.assets || {};
    const crop = plotState.crop;
    
    // Crop-specific soil impacts (alluvial soil characteristics)
    const cropSoilImpacts = {
        rice: {
            nutrientDrain: 0.015,     // High nutrient consumption
            waterImpact: 0.02,         // Increases water retention
            phShift: 0.01              // Slightly increases pH
        },
        maize: {
            nutrientDrain: 0.01,      // Moderate nutrient consumption
            waterImpact: -0.01,        // Reduces water retention
            phShift: -0.005            // Slightly decreases pH
        },
        wheat: {
            nutrientDrain: 0.012,     // Moderate-high nutrient consumption
            waterImpact: 0,            // Neutral water impact
            phShift: 0                 // Neutral pH impact
        },
        potato: {
            nutrientDrain: 0.008,     // Lower nutrient consumption
            waterImpact: 0.005,        // Slight water retention
            phShift: -0.008            // Decreases pH (prefers acidic)
        },
        tea: {
            nutrientDrain: 0.005,     // Low nutrient consumption (perennial)
            waterImpact: 0.01,         // Maintains water
            phShift: -0.015            // Strongly prefers acidic soil
        }
    };
    
    const impact = cropSoilImpacts[crop] || cropSoilImpacts.wheat;
    
    // Base soil health degradation from crop
    let soilHealthChange = -impact.nutrientDrain;
    
    // Sustainable practices improve soil quality
    if (assets.compost) {
        soilHealthChange += 0.02; // Compost significantly improves soil health
        params.ph = moveToward(params.ph, 6.5, 0.03); // Compost buffers pH toward neutral
    }
    
    if (assets.mulch) {
        soilHealthChange += 0.01; // Mulch helps retain moisture and organic matter
        params.groundwater = Math.min(1, params.groundwater + 0.01);
    }
    
    if (assets.drip) {
        // Drip irrigation prevents waterlogging and erosion
        params.groundwater = Math.max(0.3, params.groundwater); // Maintains optimal water
    }
    
    if (assets.rainwater) {
        // Rainwater harvesting helps maintain water levels
        params.groundwater = Math.min(1, params.groundwater + 0.005);
    }
    
    // Apply soil health change
    params.soilHealth = Math.max(0, Math.min(1, params.soilHealth + soilHealthChange));
    
    // Apply water impact from crop
    params.groundwater = Math.max(0, Math.min(1, params.groundwater + impact.waterImpact));
    
    // Apply pH shift from crop (unless buffered by compost)
    if (!assets.compost) {
        params.ph = Math.max(4.0, Math.min(8.0, params.ph + impact.phShift));
    }
    
    // Update UI
    if (window.farmBase.updateParametersUI) {
        window.farmBase.updateParametersUI();
    }
    
    console.log('📊 Soil quality updated: Health=' + (params.soilHealth * 100).toFixed(1) + '%, pH=' + params.ph.toFixed(2));
}

function addGrowthSparkle(plotElement) {
    const sparkle = document.createElement('div');
    sparkle.className = 'growth-sparkle';
    sparkle.style.position = 'absolute';
    sparkle.style.top = (30 + Math.random() * 40) + '%';
    sparkle.style.left = (30 + Math.random() * 40) + '%';
    sparkle.style.width = '10px';
    sparkle.style.height = '10px';
    sparkle.style.background = 'radial-gradient(circle, #FFD700, #FFA500)';
    sparkle.style.borderRadius = '50%';
    sparkle.style.zIndex = '98';
    sparkle.style.animation = 'growthSparkle 1s ease-out forwards';
    
    plotElement.appendChild(sparkle);
    
    setTimeout(() => {
        if (sparkle.parentNode) {
            sparkle.remove();
        }
    }, 1000);
}

function addReadyToHarvestEffect(plotElement) {
    plotElement.classList.add('ready-glow');
    
    // Add floating harvest icon
    const harvestIcon = document.createElement('div');
    harvestIcon.className = 'harvest-ready-icon';
    harvestIcon.innerHTML = '🌾';
    harvestIcon.style.position = 'absolute';
    harvestIcon.style.top = '-15px';
    harvestIcon.style.right = '-10px';
    harvestIcon.style.fontSize = '20px';
    harvestIcon.style.zIndex = '101';
    harvestIcon.style.animation = 'bounceFloat 2s ease-in-out infinite';
    
    plotElement.appendChild(harvestIcon);
}

// Override the water effect function
function addWaterEffect(plotElement) {
    addWaterDropAnimation(plotElement);
    
    // Add water effect overlay
    const waterEffect = document.createElement('div');
    waterEffect.className = 'water-effect-overlay';
    waterEffect.style.position = 'absolute';
    waterEffect.style.top = '0';
    waterEffect.style.left = '0';
    waterEffect.style.right = '0';
    waterEffect.style.bottom = '0';
    // Combine splash with drip-pipes graphic to reuse sustainable water asset artwork
    waterEffect.style.backgroundImage = 'url("assets/images/effects/water-effect.png"), url("assets/images/sustainable/water/drip-pipes.png")';
    waterEffect.style.backgroundSize = 'cover, 55% auto';
    waterEffect.style.backgroundRepeat = 'no-repeat, no-repeat';
    waterEffect.style.backgroundPosition = 'center, 10% 90%';
    waterEffect.style.opacity = '0.7';
    waterEffect.style.zIndex = '95';
    waterEffect.style.animation = 'fadeInOut 2s ease-in-out forwards';
    
    plotElement.appendChild(waterEffect);
    
    setTimeout(() => {
        if (waterEffect.parentNode) {
            waterEffect.remove();
        }
    }, 2000);
}

function setupRiverInteractions() {
    // Simple river interactions
    console.log('River interactions setup');
}

function setupWeatherEffects() {
    // Trigger immediately no delay
    // Rain weather loop – occasional raining every 10 seconds
    setInterval(() => {
        if (Math.random() < 0.4) {
            triggerRainfall();
        }
    }, 10000); // 40% chance every 10s
}

function triggerRainfall() {
    try {
        if (window.farmBase && window.farmBase.gameState && window.farmBase.gameState.params) {
            window.farmBase.gameState.params.weather = 'rain';
        }
    } catch (e) {}
    
    createRainEffect();
}

function createRainEffect() {
    const rainContainer = document.createElement('div');
    rainContainer.style.position = 'fixed';
    rainContainer.style.top = '0';
    rainContainer.style.left = '0';
    rainContainer.style.width = '100vw';
    rainContainer.style.height = '100vh';
    rainContainer.style.pointerEvents = 'none';
    rainContainer.style.zIndex = '9999';

    for (let i = 0; i < 70; i++) {
        const raindrop = document.createElement('div');
        raindrop.style.position = 'absolute';
        raindrop.style.width = '3px'; // Slightly thicker drop
        raindrop.style.height = Math.random() * 30 + 25 + 'px'; // Longer drops
        raindrop.style.background = 'rgba(70, 130, 180, 0.8)'; // Slightly more opaque steel blue
        raindrop.style.boxShadow = 'none'; // removing bright glow
        raindrop.style.opacity = '0.9'; // Increased opacity so they stand out more
        raindrop.style.left = Math.random() * 120 - 10 + '%';
        raindrop.style.top = '-10vh'; // start firmly above screen
        
        const duration = 0.6 + Math.random() * 0.4;
        const delay = Math.random() * 1.5;
        
        raindrop.style.animation = `rainfall ${duration}s linear infinite`;
        raindrop.style.animationDelay = `${delay}s`;
        rainContainer.appendChild(raindrop);
    }

    // Force recreate keyframes so it completely overrides old buggy animations
    let oldStyle = document.getElementById('weather-keyframes-rain');
    if (oldStyle) oldStyle.remove();
    
    const style = document.createElement('style');
    style.id = 'weather-keyframes-rain';
    style.innerHTML = `
        @keyframes rainfall {
            from { transform: translateY(0vh) translateX(0); opacity: 1; }
            to { transform: translateY(120vh) translateX(-20vw); opacity: 1; }
        }
    `;
    document.head.appendChild(style);

    document.body.appendChild(rainContainer);
    
    // Remove the rain after 6 seconds of animation
    setTimeout(() => { if (rainContainer.parentNode) rainContainer.remove(); }, 6000);
}

// Fertilizer animation and effect
function applyFertilizerEffect(row, col, plotElement) {
    // Visual pour animation
    const pour = document.createElement('div');
    pour.className = 'fertilizer-pour';
    pour.style.position = 'absolute';
    pour.style.top = '-10px';
    pour.style.left = '50%';
    pour.style.transform = 'translateX(-50%)';
    pour.style.width = '28px';
    pour.style.height = '28px';
    pour.style.backgroundImage = 'url("assets/images/effects/fertilizer-effect.png")';
    pour.style.backgroundSize = 'contain';
    pour.style.backgroundRepeat = 'no-repeat';
    pour.style.zIndex = '102';
    pour.style.animation = 'fertilizerPour 1.2s ease-in forwards';
    plotElement.appendChild(pour);

    // Sparkles on soil
    setTimeout(() => {
        for (let i = 0; i < 5; i++) {
            setTimeout(() => addGrowthSparkle(plotElement), i * 120);
        }
    }, 600);

    // Determine fertilizer type from global state (natural vs artificial)
    const fertType = (window.farmBase.gameState && window.farmBase.gameState.fertilizerType) || 'natural';

    // Light boost: if not ready, nudge stage up by 1 (max 4),
    // using the correct source key for growth plans
    const state = window.farmBase.getPlotState(row, col);
    if (state && state.crop && state.stage < 4) {
        const sourceKey = (fertType === 'natural') ? 'natural-fert' : 'artificial-fert';
        nudgeGrowth(row, col, plotElement, sourceKey);
    }

    // Update parameters based on fertilizer type
    if (fertType === 'natural-fert' || fertType === 'natural') {
        window.farmBase.updateParametersOnAction('fertilize-natural');
    } else {
        window.farmBase.updateParametersOnAction('fertilize-artificial');
    }
    window.farmBase.updateParametersUI();

    setTimeout(() => {
        if (pour.parentNode) pour.remove();
    }, 1400);
}

// Render crop details in the right sidebar
function renderSelectedCropDetails() {
    const crop = (window.farmBase.gameState && window.farmBase.gameState.selectedCrop) || 'rice';
    const detailsEl = document.getElementById('crop-details');
    if (!detailsEl) return;
    const info = getCropInfo(crop);
    const price = (window.farmBase.gameState.priceMap && window.farmBase.gameState.priceMap[crop] != null)
        ? Math.round(window.farmBase.gameState.priceMap[crop]) : '–';
    detailsEl.innerHTML = `
        <div><strong>${toTitle(crop)}</strong> — Today: ₹${price}/kg</div>
        <div>Best soil: ${info.soil}</div>
        <div>Water need: ${info.water}</div>
        <div>Season: ${info.season}</div>
        <div>Duration: ${info.duration}</div>
        <div style="margin-top:6px; opacity:0.9;">${info.notes}</div>
    `;
}

function getCropInfo(crop) {
    const map = {
        rice:   { soil: 'Alluvial, clayey', water: 'High', season: 'Kharif', duration: '90–120 days', notes: 'Thrives in standing water; avoid drought stress.' },
        wheat:  { soil: 'Alluvial, loam',  water: 'Moderate', season: 'Rabi',   duration: '100–120 days', notes: 'Prefers cool, dry climate; ensure timely irrigation at tillering and grain filling.' },
        potato: { soil: 'Sandy loam',      water: 'Moderate', season: 'Rabi',   duration: '70–90 days', notes: 'Well-drained soil; avoid waterlogging to prevent rot.' },
        maize:  { soil: 'Alluvial, loam',  water: 'Moderate', season: 'Kharif', duration: '90–110 days', notes: 'Sensitive to moisture stress at tasseling and silking.' },
        tea:    { soil: 'Acidic, well-drained', water: 'High', season: 'Perennial', duration: '—', notes: 'Prefers acidic soils (pH 4.5–5.5); shelter from harsh winds.' }
    };
    return map[crop] || { soil: 'Alluvial', water: 'Moderate', season: '—', duration: '—', notes: '—' };
}

function toTitle(s){ return (s||'').replace(/\b\w/g,c=>c.toUpperCase()); }

// One-time-care hints for each crop so players know how to manage them
function showCropCareHint(crop) {
    if (!window.farmBase || !window.farmBase.gameState) return;
    const gs = window.farmBase.gameState;
    gs.cropHintsShown = gs.cropHintsShown || {};
    if (gs.cropHintsShown[crop]) return; // already hinted this session
    gs.cropHintsShown[crop] = true;

    const hints = {
        rice: 'Rice in alluvial valleys loves water – use drip or rainwater harvesting and avoid long dry gaps.',
        wheat: 'Wheat prefers cool, well-drained alluvial soil – irrigate at key stages and avoid overwatering.',
        maize: 'Maize copes with some drought, but mulch and compost keep yields stable in alluvial soils.',
        potato: 'Potato needs loose, well-drained beds – avoid standing water and add compost for tuber quality.',
        tea: 'Tea needs acidic, moist but well-drained soil – combine mulch, compost and careful irrigation.'
    };
    const msg = hints[crop] || 'Balance water, soil health, and pH, and always pair crops with sustainable assets.';
    window.farmBase.showMessage(msg, 'info');
}

// Immediate planting guide: explain practices needed to reach harvest for each crop
function showPlantingGuide(crop) {
    if (!window.farmBase || !window.farmBase.showMessage) return;
    const guides = {
        rice: 'Rice: after planting, switch to Water and click this tile, then install Drip Irrigation or a Rainwater Tank here. Keep groundwater around 60–80% and avoid heavy chemical fertilizer to reach harvest.',
        wheat: 'Wheat: water just after planting and again at key stages, then add Compost on this plot. Avoid waterlogging and keep soil pH near 6.0–7.5 for a good harvest.',
        maize: 'Maize: use Mulch and Compost on this tile to handle dry spells, and water during tasseling/silking. Moderate water with good soil health will carry it to harvest.',
        potato: 'Potato: keep this plot well-drained – avoid standing water. Add Compost and light, regular watering; Mulch helps protect tubers and improves quality.',
        tea: 'Tea: needs acidic, moist but well-drained soil. After planting, install Mulch and Drip, keep groundwater steady, and avoid raising pH above about 5.5.'
    };
    const msg = guides[crop] || 'After planting, water this tile and pair it with sustainable assets like compost, mulch, drip, or rainwater to carry the crop to harvest.';
    window.farmBase.showMessage(msg, 'info');
}
// UI bindings for sustainable practices, fertilizer type, weather, and pH controls
document.addEventListener('DOMContentLoaded', function() {
    // Fertilizer type radios
    document.querySelectorAll('input[name="fertilizer-type"]').forEach(inp => {
        inp.addEventListener('change', function() {
            if (this.checked) {
                window.farmBase.setFertilizerType(this.value);
            }
        });
    });
    // Practice toggles
    document.querySelectorAll('.practice-toggle').forEach(chk => {
        chk.addEventListener('change', function() {
            const key = this.getAttribute('data-practice');
            window.farmBase.togglePractice(key, this.checked);
        });
    });
    // Weather select
    const weatherSel = document.getElementById('weather-select');
    if (weatherSel) {
        weatherSel.addEventListener('change', function(){
            window.farmBase.gameState.params.weather = this.value;
            window.farmBase.updateParametersUI();
            window.farmBase.saveGameState && window.farmBase.saveGameState();
        });
    }
    // pH slider
    const phInput = document.getElementById('ph-input');
    if (phInput) {
        phInput.addEventListener('input', function(){
            window.farmBase.gameState.params.ph = parseFloat(this.value);
            window.farmBase.updateParametersUI();
            window.farmBase.saveGameState && window.farmBase.saveGameState();
        });
    }
    // Fetch initial prices for inventory
    if (window.farmBase.fetchPrices) {
        window.farmBase.fetchPrices();
    }

    // Mentor ask button
    const askBtn = document.getElementById('ask-mentor-btn');
    if (askBtn) {
        askBtn.addEventListener('click', function(){
            const q = (document.getElementById('mentor-question') || {}).value || 'Give a quick sustainable tip for my current conditions.';
            const answerEl = document.getElementById('mentor-answer');
            if (answerEl) answerEl.textContent = 'Thinking...';
            window.farmBase.askMentor(q).then(ans => {
                if (answerEl) answerEl.textContent = ans;
            }).catch(() => {
                if (answerEl) answerEl.textContent = 'Try compost, mulching, and drip irrigation to improve soil health and conserve water.';
            });
        });
    }

    // Refresh prices
    const refreshBtn = document.getElementById('refresh-prices-btn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', function(){
            window.farmBase.fetchPrices();
        });
    }

    // Government support
    const govBtn = document.getElementById('gov-support-btn');
    if (govBtn) {
        govBtn.addEventListener('click', function(){
            window.farmBase.applyGovSupport();
        });
    }

    // Market buttons
    const sellAll = document.getElementById('sell-all-btn');
    if (sellAll) sellAll.addEventListener('click', () => window.farmBase.sellAllInventory());
    const storeC = document.getElementById('store-cereals-btn');
    if (storeC) storeC.addEventListener('click', () => window.farmBase.storeAllCereals());
    const storeP = document.getElementById('store-produce-btn');
    if (storeP) storeP.addEventListener('click', () => window.farmBase.storeAllProduce());

    // Start news ticker
    window.farmBase.startNewsTicker && window.farmBase.startNewsTicker();

    // Personal tips input/save
    const tipIn = document.getElementById('personal-tip-input');
    const tipBtn = document.getElementById('save-personal-tip');
    const tipList = document.getElementById('personal-tips-list');
    function renderTips(){
        const arr = JSON.parse(localStorage.getItem('personalTips')||'[]');
        if (!tipList) return;
        tipList.innerHTML = arr.slice(-5).map(t=>'<div>• ' + escapeHtml(t) + '</div>').join('');
    }
    function escapeHtml(s){
        return (s||'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]));
    }
    if (tipBtn && tipIn) {
        tipBtn.addEventListener('click', function(){
            const v = (tipIn.value||'').trim();
            if (!v) return;
            const arr = JSON.parse(localStorage.getItem('personalTips')||'[]');
            arr.push(v);
            localStorage.setItem('personalTips', JSON.stringify(arr));
            tipIn.value = '';
            renderTips();
            window.farmBase.showMessage('Saved your tip.', 'success');
        });
        renderTips();
    }
});

function getAdaptiveGrowthPlan(state, row, col) {
    const crop = state && state.crop;
    const params = (window.farmBase && window.farmBase.gameState && window.farmBase.gameState.params) || {};
    const profile = window.farmBase.getCropProfile ? window.farmBase.getCropProfile(crop) : { waterPreference: 'moderate', sensitivity: 'medium' };
    const weather = params.weather || 'normal';
    const gw = typeof params.groundwater === 'number' ? params.groundwater : 0.6;
    const health = typeof params.soilHealth === 'number' ? params.soilHealth : 0.6;
    const ph = typeof params.ph === 'number' ? params.ph : 6.5;
    const assets = (state && state.assets) || {};

    const plan = [];

    // Step 1: unblock the most limiting factor first.
    if (health < 0.5) {
        plan.push({ keys: ['compost', 'natural-fert'], label: 'Soil health is low. Add Compost or Organic Mix first.' });
    } else if (gw < 0.32) {
        plan.push({ keys: ['drip', 'rainwater', 'water'], label: 'Groundwater is low. Install Drip/Rainwater support before watering more.' });
    } else if (ph < 5.4 || ph > 7.4) {
        plan.push({ keys: ['compost', 'natural-fert'], label: 'pH is off-range. Use compost-led correction before aggressive growth steps.' });
    } else {
        plan.push({ keys: ['water'], label: 'Start with a measured irrigation on this plot.' });
    }

    // Step 2: crop water strategy.
    if (profile.waterPreference === 'wet') {
        plan.push({ keys: ['drip', 'rainwater', 'water'], label: 'Keep moisture steady with drip/rainwater support.' });
    } else if (profile.waterPreference === 'dry') {
        plan.push({ keys: ['mulch', 'water'], label: 'Conserve moisture with mulch and only light irrigation.' });
    } else {
        plan.push({ keys: ['water', 'mulch', 'drip'], label: 'Use balanced irrigation and moisture cover.' });
    }

    // Step 3: resilience step based on weather and sensitivity.
    if (weather === 'drought') {
        plan.push({ keys: ['mulch', 'rainwater', 'drip'], label: 'Drought mode: prioritize mulch + drip/rainwater.' });
    } else if (weather === 'flood') {
        plan.push({ keys: ['drip', 'trees', 'mulch'], label: 'Flood risk: avoid overwatering; protect soil with trees/mulch.' });
    } else if (weather === 'hail') {
        plan.push({ keys: ['mulch', 'trees'], label: 'Cold/wind stress: protect roots using mulch and tree cover.' });
    } else if (profile.sensitivity === 'high') {
        plan.push({ keys: ['compost', 'mulch', 'natural-fert'], label: 'Sensitive crop: keep nutrition organic and gentle.' });
    } else {
        plan.push({ keys: ['natural-fert', 'compost', 'mulch'], label: 'Finish with sustainable nutrition and cover.' });
    }

    // If assets already exist, make steps slightly flexible.
    if (assets.drip || assets.rainwater) {
        plan[1] = { keys: ['water', 'mulch', 'natural-fert'], label: 'Irrigation support is active. Focus on water timing + soil cover.' };
    }

    return plan;
}

// Helper to advance growth by one stage with visuals and messages
function nudgeGrowth(row, col, plotElement, source) {
    const state = window.farmBase.getPlotState(row, col);
    if (!state || !state.crop) return;
    const wasStage = state.stage;
    state.growthStepIndex = state.growthStepIndex || 0;

    const plan = getAdaptiveGrowthPlan(state, row, col);
    if (plan && state.growthStepIndex < plan.length) {
        const step = plan[state.growthStepIndex];
        const expectedArr = step.keys || [];
        if (!expectedArr.includes(source)) {
            // Wrong step for this stage – explain what is needed next
            const prettySource = {
                water: 'Water',
                compost: 'Compost',
                mulch: 'Mulch',
                drip: 'Drip irrigation',
                rainwater: 'Rainwater tank',
                trees: 'Trees / windbreak',
                'natural-fert': 'Natural fertilizer',
                'artificial-fert': 'Chemical fertilizer'
            };
            const needed = expectedArr.map(k => prettySource[k] || k).join(' or ');
            window.farmBase.showMessage(`Next step for ${toTitle(state.crop)} is: ${needed} on this plot, not ${prettySource[source] || source}.`, 'warning');
            return;
        }
    }

    // Advance growth
    state.growthStepIndex = (state.growthStepIndex || 0) + 1;
    state.stage = Math.min(4, 1 + state.growthStepIndex);

    let msg = '';
    if (state.stage >= 4) {
        state.ready = true;
        addReadyToHarvestEffect(plotElement);
        msg = 'Crop reached full growth – ready to harvest.';
    } else {
        msg = 'Good practice! Crop advanced to the next growth stage.';
    }

    window.farmBase.setPlotState(row, col, state);
    updatePlotVisual(row, col, plotElement);
    addGrowthSparkle(plotElement);
    if (typeof updateGrowthInstructions === 'function') {
        updateGrowthInstructions(row, col);
    }
    window.farmBase.showMessage(msg, 'success');
    console.log('🌱 Growth nudged by', source, 'from stage', wasStage, 'to', state.stage, 'stepIndex', state.growthStepIndex);
}

// Place sustainable asset overlay on plot corners
function placeSustainableAsset(row, col, plotElement, key) {
    // Prevent duplicate placement on same plot
    const state = window.farmBase.getPlotState(row, col);
    if (state && state.assets && state.assets[key]) {
        window.farmBase.showMessage('This plot already has ' + key + ' installed.', 'info');
        return;
    }
    // Save to plot state with inventory check
    if (window.farmBase.setPlotAsset) {
        const ok = window.farmBase.setPlotAsset(row, col, key, true);
        if (!ok) return; // no stock
    }
    // Remove existing icon for this key if present
    const prev = plotElement.querySelector('.asset-icon.' + key);
    if (prev) prev.remove();
    const icon = document.createElement('div');
    icon.className = 'asset-icon ' + key;
    icon.style.position = 'absolute';
    icon.style.width = '28px';
    icon.style.height = '28px';
    icon.style.backgroundSize = 'contain';
    icon.style.backgroundRepeat = 'no-repeat';
    icon.style.zIndex = '103';
    // Positions: compost/rainwater left side; drip right side
    if (key === 'drip') {
        icon.style.right = '4px';
        icon.style.bottom = '4px';
        icon.style.backgroundImage = 'url("assets/images/sustainable/water/drip-controller.png")';
    } else if (key === 'rainwater') {
        icon.style.left = '4px';
        icon.style.bottom = '4px';
        icon.style.backgroundImage = 'url("assets/images/sustainable/water/rainwater-tank.png")';
    } else if (key === 'compost') {
        icon.style.left = '4px';
        icon.style.top = '4px';
        icon.style.backgroundImage = 'url("assets/images/sustainable/soil/compost-pit.png")';
    } else if (key === 'mulch') {
        icon.style.right = '4px';
        icon.style.top = '4px';
        icon.style.backgroundImage = 'url("assets/images/sustainable/soil/mulch.png")';
    } else if (key === 'solar') {
        icon.style.left = '50%';
        icon.style.top = '50%';
        icon.style.transform = 'translate(-50%, -50%)';
        icon.style.backgroundImage = 'url("assets/images/sustainable/energy/solar-pump.png")';
    } else if (key === 'wind') {
        icon.style.left = 'calc(50% - 14px)';
        icon.style.top = '2px';
        icon.style.backgroundImage = 'url("assets/images/sustainable/energy/wind-turbine.png")';
    } else if (key === 'biogas') {
        icon.style.left = '2px';
        icon.style.bottom = '2px';
        icon.style.backgroundImage = 'url("assets/images/sustainable/energy/biogas.png")';
    } else if (key === 'trees') {
        icon.style.right = '2px';
        icon.style.top = '2px';
        icon.style.backgroundImage = 'url("assets/images/sustainable/energy/trees.png")';
    }
    plotElement.appendChild(icon);
    
    // Sustainable assets push growth forward if crop is planted
    if (state.crop) {
        try {
            if (typeof nudgeGrowth === 'function') {
                nudgeGrowth(row, col, plotElement, key);
            }
        } catch (e) {}
        window.farmBase.showMessage('Installed ' + key.replace('-', ' ') + '! This sustainable practice supports the crop at this stage.', 'success');
    } else {
        window.farmBase.showMessage('Installed ' + key.replace('-', ' ') + ' on this plot.', 'success');
    }
}

// Remove one installed asset from the plot (priority: drip, rainwater, compost)
function removeOneAsset(row, col, plotElement) {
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
    // Remove icon if present
    const prev = plotElement.querySelector('.asset-icon.' + toRemove);
    if (prev) prev.remove();
    window.farmBase.showMessage('Removed ' + toRemove + ' and returned to inventory.', 'success');
}

// Utility to get the plot DOM at (r,c)
function getPlotEl(r,c){
    return document.querySelector('.farming-plot[data-row="' + r + '"][data-col="' + c + '"]');
}

// Place an intersection (between four tiles) asset hub affecting (r,c),(r+1,c),(r,c+1),(r+1,c+1)
function placeIntersectionAsset(r, c, type) {
    // Create or find a hub element positioned in the center between four plots
    const topLeft = getPlotEl(r,c);
    const topRight = getPlotEl(r, c+1);
    const bottomLeft = getPlotEl(r+1, c);
    const bottomRight = getPlotEl(r+1, c+1);
    if (!topLeft || !topRight || !bottomLeft || !bottomRight) return;
    const parent = topLeft.parentElement; // farming-grid-overlay
    const hub = document.createElement('div');
    hub.className = 'intersection-asset ' + type;
    // position hub roughly at the center of the four plots using their offsets
    const a = topLeft.getBoundingClientRect();
    const b = bottomRight.getBoundingClientRect();
    const parentRect = parent.getBoundingClientRect();
    const cx = (a.left + b.right) / 2 - parentRect.left;
    const cy = (a.top + b.bottom) / 2 - parentRect.top;
    hub.style.left = (cx - 18) + 'px';
    hub.style.top = (cy - 18) + 'px';
    parent.appendChild(hub);
    // Mark a lightweight effect on the four plots (visual only for now)
    [topLeft, topRight, bottomLeft, bottomRight].forEach(el => {
        el.classList.add('has-hub-' + type);
    });
}

// ============================================
// INTEGRATE WITH NEW GAME STATE SYSTEM
// ============================================

// Initialize UI with saved game state
document.addEventListener('DOMContentLoaded', function() {
    // Wait for gameState to be ready
    setTimeout(() => {
        if (window.gameState) {
            window.gameState.updateUI();
            console.log('✓ Game state loaded from localStorage');
        }
    }, 500);
});

// Update crop/asset button handlers
document.addEventListener('click', function(e) {
    // Handle crop selection
    const cropBtn = e.target.closest('.crop-btn-sidebyside');
    if (cropBtn) {
        const crop = cropBtn.getAttribute('data-crop');
        document.querySelectorAll('.crop-btn-sidebyside').forEach(b => b.classList.remove('active'));
        cropBtn.classList.add('active');
        if (window.gameState) {
            window.gameState.set('selectedCrop', crop);
        }
        if (window.farmBase && window.farmBase.gameState) {
            window.farmBase.gameState.selectedCrop = crop;
            if (typeof window.farmBase.saveGameState === 'function') {
                window.farmBase.saveGameState();
            }
        }
    }

    // Handle sustainable asset usage
    const assetBtn = e.target.closest('[data-tool^="asset-"]');
    if (assetBtn && window.gameState) {
        const tool = assetBtn.getAttribute('data-tool');
        // For all asset tools (including remove), we just update the
        // selected tool and let per-plot logic & farmBase.setPlotAsset
        // handle actual placement/removal and inventory.
        if (tool !== 'asset-remove') {
            const assetType = tool.replace('asset-', '');
            const count = window.gameState.get(`sustainableAssets.${assetType}`) || 0;
            if (count <= 0) {
                window.notify.warning(`You're out of ${assetType}. Earn coins and buy more from the marketplace.`, 3500);
            }
        }
    }

    // Handle fertilizer type selection
    const fertBtn = e.target.closest('[data-tool$="-fert"], [data-tool="nitrogen"], [data-tool="phosphorus"], [data-tool="potassium"]');
    if (fertBtn && window.gameState) {
        const fertType = fertBtn.getAttribute('data-tool');
        window.gameState.set('selectedFertilizer', fertType);
        document.querySelectorAll('[data-tool$="-fert"], [data-tool="nitrogen"], [data-tool="phosphorus"], [data-tool="potassium"]').forEach(b => b.classList.remove('active'));
        fertBtn.classList.add('active');
        window.notify.info(`Selected: ${fertType.replace('-', ' ')}`);
    }
});