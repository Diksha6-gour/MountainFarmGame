document.addEventListener('DOMContentLoaded', () => {
    const environmentData = {
        "balcony-starter": {
            label: "Balcony Starter",
            copy: "Balanced light and simple watering make this the easiest place to begin.",
            alert: "assets/images/home-garden/ui/home-garden-tip-card.png"
        },
        "terrace-kitchen-patch": {
            label: "Terrace Kitchen Patch",
            copy: "Bright, spacious, and ideal for support crops and larger containers.",
            alert: "assets/images/home-garden/ui/home-garden-tip-card.png"
        },
        "kitchen-window-corner": {
            label: "Kitchen Window Corner",
            copy: "Good for herbs, seedlings, and daily kitchen harvests.",
            alert: "assets/images/home-garden/ui/home-garden-tip-card.png"
        },
        "apartment-rooftop": {
            label: "Apartment Rooftop",
            copy: "Hotter sun and stronger wind. Great for hardy crops if watered well.",
            alert: "assets/images/home-garden/ui/home-garden-heat-alert.png"
        },
        "shaded-corner": {
            label: "Shaded Corner",
            copy: "Useful for leafy greens and herbs that dislike harsh light.",
            alert: "assets/images/home-garden/ui/home-garden-tip-card.png"
        },
        "rainy-season-balcony": {
            label: "Rainy Balcony",
            copy: "Keep drainage open. Too much water can drown roots quickly.",
            alert: "assets/images/home-garden/ui/home-garden-monsoon-alert.png"
        },
        "heat-stress-scene": {
            label: "Heat Stress Scene",
            copy: "Use shade cloth and deeper watering to keep crops from wilting.",
            alert: "assets/images/home-garden/ui/home-garden-heat-alert.png"
        },
        "indoor-night-care": {
            label: "Indoor Night Care",
            copy: "Watch for pests and low light. Use sprayers and bright windows.",
            alert: "assets/images/home-garden/ui/home-garden-pest-alert.png"
        }
    };

    const cropData = {
        "aloe-vera": { label: "Aloe Vera", copy: "A hardy succulent that likes bright light and sparse watering.", sun: "Bright", water: "Low", support: "No" },
        "beans": { label: "Beans", copy: "A climbing crop that benefits from stakes or a trellis.", sun: "Full", water: "Moderate", support: "Yes" },
        "brinjal": { label: "Brinjal", copy: "A productive heat lover that rewards regular feeding.", sun: "Full", water: "Moderate", support: "Maybe" },
        "coriander": { label: "Coriander", copy: "A quick herb that likes cool starts and regular harvesting.", sun: "Partial", water: "Even", support: "No" },
        "curry-leaf": { label: "Curry Leaf", copy: "A woody kitchen tree that grows slowly but lasts a long time.", sun: "Bright", water: "Low", support: "Maybe" },
        "green-chilli": { label: "Green Chilli", copy: "Heat loving and steady; too much stress slows fruiting.", sun: "Full", water: "Even", support: "Yes" },
        "lemon": { label: "Lemon", copy: "Needs a deeper pot, patience, and lots of sunlight.", sun: "Full", water: "Even", support: "Maybe" },
        "methi": { label: "Methi", copy: "Fast leafy growth that works well in shallow containers.", sun: "Partial", water: "Even", support: "No" },
        "mint": { label: "Mint", copy: "A vigorous herb that prefers containment and regular trimming.", sun: "Partial", water: "Even", support: "No" },
        "okra": { label: "Okra", copy: "A vertical summer crop that enjoys height and warmth.", sun: "Full", water: "Moderate", support: "Yes" },
        "spinach": { label: "Spinach", copy: "Prefers cooler conditions and gentle watering.", sun: "Partial", water: "Even", support: "No" },
        "spring-onion": { label: "Spring Onion", copy: "Shallow roots and quick regrowth make this a friendly crop.", sun: "Partial", water: "Even", support: "No" },
        "tomato": { label: "Tomato", copy: "Needs support, regular feeding, and steady moisture.", sun: "Full", water: "Even", support: "Yes" },
        "tulsi": { label: "Tulsi", copy: "An easy, useful herb that likes bright light and pinching.", sun: "Bright", water: "Low", support: "No" }
    };

    const containerData = [
        { id: "clay-pot", label: "Clay Pot", copy: "Breathable and classic. Great for most herbs and balcony crops." },
        { id: "grow-bag", label: "Grow Bag", copy: "Lightweight and flexible with excellent drainage." },
        { id: "hanging-basket", label: "Hanging Basket", copy: "Best for trailing herbs, compact flowers, and small space gardening." },
        { id: "raised-bed", label: "Raised Bed", copy: "Useful for larger terrace or rooftop plantings." },
        { id: "rectangular-tray", label: "Rectangular Tray", copy: "Perfect for mixed greens and narrow ledges." },
        { id: "seed-tray", label: "Seed Tray", copy: "Ideal for starting seedlings before transplanting." },
        { id: "vertical-planter", label: "Vertical Planter", copy: "A wall-friendly option for high-density greens." },
        { id: "window-box", label: "Window Box", copy: "Great for shallow-rooted plants close to the kitchen." }
    ];

    const toolData = [
        { id: "trowel", label: "Trowel", copy: "Prepare soil before sowing." , action: "soil" },
        { id: "watering-can", label: "Watering Can", copy: "Water through the growth stages.", action: "water" },
        { id: "hand-sprayer", label: "Hand Sprayer", copy: "Handle pests and dampen leaves when needed.", action: "spray" },
        { id: "moisture-meter", label: "Moisture Meter", copy: "Inspect whether the soil still needs water.", action: "inspect" },
        { id: "seed-scoop", label: "Seed Scoop", copy: "Sow seeds more neatly into prepared soil.", action: "sow" },
        { id: "support-stakes", label: "Support Stakes", copy: "Add vertical support for beans and tomatoes.", action: "stake" },
        { id: "shade-net", label: "Shade Net", copy: "Reduce sun stress in hot scenes.", action: "shade" },
        { id: "pruning-shears", label: "Pruning Shears", copy: "Harvest cleanly and reset the bed.", action: "harvest" }
    ];

    const ecoData = [
        { id: "compost-bin", label: "Compost Bin", copy: "Turns kitchen scraps into steady nutrition.", bonus: "Growth boost" },
        { id: "vermicompost-tub", label: "Vermicompost Tub", copy: "Fast, rich compost for container crops.", bonus: "Growth boost" },
        { id: "cocopeat-mix", label: "Cocopeat Mix", copy: "Light and airy, with good moisture retention.", bonus: "Soil mix" },
        { id: "potting-mix", label: "Potting Mix", copy: "Balanced starter mix for container plants.", bonus: "Soil mix" },
        { id: "mulch-layer", label: "Mulch Layer", copy: "Helps hold moisture and keep roots cooler.", bonus: "Water retention" },
        { id: "wick-bottle", label: "Wick Bottle", copy: "A passive watering helper for busy days.", bonus: "Water helper" },
        { id: "self-watering-planter", label: "Self-Watering Planter", copy: "Keeps a reservoir below the root zone.", bonus: "Water helper" },
        { id: "rain-bucket", label: "Rain Bucket", copy: "Stores rainwater for later watering sessions.", bonus: "Water helper" },
        { id: "neem-spray", label: "Neem Spray", copy: "A classic pest-control option for home gardens.", bonus: "Pest control" },
        { id: "seedling-tray", label: "Seedling Tray", copy: "Gentle starts for tiny seedlings before transplanting.", bonus: "Seed support" },
        { id: "shade-cloth", label: "Shade Cloth", copy: "Protects tender crops from harsh heat.", bonus: "Heat relief" },
        { id: "bamboo-stake", label: "Bamboo Stake", copy: "Natural support for climbers and fruiting crops.", bonus: "Support" },
        { id: "compact-trellis", label: "Compact Trellis", copy: "A clean vertical frame for balcony climbers.", bonus: "Support" }
    ];

    const decorData = [
        { id: "railing-planter", label: "Railing Planter", copy: "Keeps greenery along the edge of the balcony." },
        { id: "hanging-pot", label: "Hanging Pot", copy: "Adds height and softens the scene." },
        { id: "clay-pot-stack", label: "Clay Pot Stack", copy: "Makes the stage feel lived-in and practical." },
        { id: "herb-label", label: "Herb Label", copy: "Useful in real gardens to avoid confusion." },
        { id: "crate-planter", label: "Crate Planter", copy: "A rustic box for mixed herbs." },
        { id: "rooftop-edge", label: "Rooftop Edge", copy: "A practical edge piece for rooftop layouts." }
    ];

    const backgroundDecorMap = {
        "balcony-starter": ["railing-planter", "herb-label"],
        "terrace-kitchen-patch": ["rooftop-edge", "clay-pot-stack"],
        "kitchen-window-corner": ["hanging-pot", "herb-label"],
        "apartment-rooftop": ["rooftop-edge", "crate-planter"],
        "shaded-corner": ["crate-planter", "herb-label"],
        "rainy-season-balcony": ["clay-pot-stack", "hanging-pot"],
        "heat-stress-scene": ["railing-planter", "rooftop-edge"],
        "indoor-night-care": ["herb-label", "hanging-pot"]
    };

    const ecoVisualMap = {
        "compost-bin": { left: '5%', bottom: '10%', width: '92px' },
        "vermicompost-tub": { right: '8%', bottom: '11%', width: '88px' },
        "cocopeat-mix": { left: '42%', bottom: '9%', width: '86px' },
        "potting-mix": { left: '50%', bottom: '9%', width: '86px' },
        "mulch-layer": { left: '0', right: '0', bottom: '0', width: '100%', height: '18%', opacity: '0.55' },
        "wick-bottle": { right: '18%', bottom: '16%', width: '72px' },
        "self-watering-planter": { left: '18%', bottom: '12%', width: '90px' },
        "rain-bucket": { left: '10%', bottom: '13%', width: '86px' },
        "neem-spray": { right: '11%', top: '14%', width: '72px' },
        "seedling-tray": { left: '42%', bottom: '6%', width: '90px' },
        "shade-cloth": { left: '0', right: '0', top: '0', width: '100%', height: '100%', opacity: '0.18' },
        "bamboo-stake": { right: '28%', bottom: '16%', width: '68px' },
        "compact-trellis": { right: '36%', bottom: '16%', width: '74px' }
    };

    const effectAssets = {
        water: "watering-splash.png",
        compost: "compost-boost.png",
        harvest: "harvest-pop.png",
        heat: "heat-stress.png",
        pest: "pest-scare.png"
    };

    const state = {
        environment: "balcony-starter",
        selectedSeed: null,
        selectedContainer: null,
        selectedTool: "trowel",
        activeEcos: new Set(),
        activeDecor: new Set(),
        focusSlot: 0,
        journalOpen: true,
        archiveOpen: false,
        slots: Array.from({ length: 12 }, () => ({
            container: null,
            soil: false,
            soilType: null,
            seed: null,
            stage: 0,
            watered: false,
            support: null,
            shade: false,
            pests: false
        }))
    };

    const dom = {
        background: document.getElementById('garden-background'),
        decorLayer: document.getElementById('garden-decor-layer'),
        effectsLayer: document.getElementById('garden-effects-layer'),
        grid: document.getElementById('garden-grid'),
        journal: document.getElementById('garden-journal'),
        journalToggle: document.getElementById('journal-toggle'),
        journalClose: document.getElementById('journal-close'),
        journalOpen: document.getElementById('journal-open'),
        journalMode: document.getElementById('journal-mode'),
        journalTitle: document.getElementById('journal-title'),
        journalText: document.getElementById('journal-text'),
        journalImage: document.getElementById('journal-image'),
        journalMeta: document.getElementById('journal-meta'),
        journalProgress: document.getElementById('journal-progress'),
        hudEnvironment: document.getElementById('hud-environment'),
        hudEnvironmentCopy: document.getElementById('hud-environment-copy'),
        hudGrowth: document.getElementById('hud-growth'),
        hudGrowthCopy: document.getElementById('hud-growth-copy'),
        hudCare: document.getElementById('hud-care'),
        hudProgressFill: document.getElementById('hud-progress-fill'),
        envGrid: document.getElementById('env-grid'),
        containerGrid: document.getElementById('container-grid'),
        seedGrid: document.getElementById('seed-grid'),
        toolGrid: document.getElementById('tool-grid'),
        ecoGrid: document.getElementById('eco-grid'),
        decorGrid: document.getElementById('decor-grid'),
        dockTabs: document.getElementById('dock-tabs'),
        archiveToggle: document.getElementById('archive-toggle'),
        archiveModal: document.getElementById('reference-modal'),
        archiveClose: document.getElementById('archive-close'),
        archiveCropGrid: document.getElementById('archive-crop-grid'),
        archiveEcoGrid: document.getElementById('archive-eco-grid'),
        harvestModal: document.getElementById('harvest-modal'),
        harvestClose: document.getElementById('harvest-close'),
        harvestImage: document.getElementById('harvest-image'),
        harvestTitle: document.getElementById('harvest-title'),
        harvestCopy: document.getElementById('harvest-copy'),
        hoverBubble: document.getElementById('hover-bubble'),
        toast: document.getElementById('toast')
    };

    const activeToolCardMap = new Map();
    const seedCardMap = new Map();
    const containerCardMap = new Map();
    const ecoCardMap = new Map();
    const decorCardMap = new Map();
    const environmentCardMap = new Map();

    let hoverData = null;
    let archiveBuilt = false;

    function normalizeCropId(id) {
        return id === 'curry-leaves' ? 'curry-leaf' : id;
    }

    function asset(folder, file) {
        return `assets/images/home-garden/${folder}/${file}`;
    }

    function showToast(message) {
        dom.toast.textContent = message;
        dom.toast.classList.remove('hidden');
        clearTimeout(window.homeGardenToastTimer);
        window.homeGardenToastTimer = setTimeout(() => dom.toast.classList.add('hidden'), 2200);
    }

    function spawnEffect(effectKey, x, y) {
        const file = effectAssets[effectKey];
        if (!file) return;
        const img = document.createElement('img');
        img.src = asset('effects', file);
        img.className = 'eff-drift';
        img.style.left = `${x}px`;
        img.style.top = `${y}px`;
        dom.effectsLayer.appendChild(img);
        setTimeout(() => img.remove(), 1100);
    }

    function makePill(text) {
        const pill = document.createElement('span');
        pill.className = 'journal-pill';
        pill.textContent = text;
        return pill;
    }

    function setHover(title, text, x, y) {
        hoverData = { title, text, x, y };
        dom.hoverBubble.innerHTML = `<strong>${title}</strong><div>${text}</div>`;
        dom.hoverBubble.classList.remove('hidden');
        moveHover(x, y);
    }

    function moveHover(x, y) {
        if (!hoverData) return;
        const left = Math.min(x + 16, window.innerWidth - 280);
        const top = Math.min(y + 16, window.innerHeight - 140);
        dom.hoverBubble.style.left = `${Math.max(12, left)}px`;
        dom.hoverBubble.style.top = `${Math.max(12, top)}px`;
    }

    function hideHover() {
        hoverData = null;
        dom.hoverBubble.classList.add('hidden');
    }

    function closeArchive() {
        dom.archiveModal.classList.add('hidden');
        state.archiveOpen = false;
    }

    function openArchive() {
        if (!archiveBuilt) {
            buildArchive();
            archiveBuilt = true;
        }
        dom.archiveModal.classList.remove('hidden');
        state.archiveOpen = true;
    }

    function selectArchiveTab(panelId) {
        document.querySelectorAll('.archive-tab').forEach(tab => tab.classList.toggle('active', tab.dataset.archivePanel === panelId));
        document.querySelectorAll('.archive-panel').forEach(panel => panel.classList.toggle('active', panel.id === panelId));
    }

    function setJournal({ mode, title, text, image, meta = [], progress = 0 }) {
        dom.journalMode.textContent = mode;
        dom.journalTitle.textContent = title;
        dom.journalText.textContent = text;
        dom.journalImage.src = image;
        dom.journalMeta.innerHTML = '';
        meta.forEach(item => dom.journalMeta.appendChild(makePill(item)));
        dom.journalProgress.style.width = `${Math.max(0, Math.min(100, progress))}%`;
    }

    function updateHud() {
        const env = environmentData[state.environment];
        dom.hudEnvironment.textContent = env.label;
        dom.hudEnvironmentCopy.textContent = env.copy;

        const slot = state.slots[state.focusSlot];
        if (slot.seed) {
            const crop = cropData[slot.seed];
            dom.hudGrowth.textContent = `${crop.label} stage ${slot.stage}/4`;
            dom.hudGrowthCopy.textContent = slot.stage >= 4 ? 'Ready to harvest.' : 'Water the plant to move to the next stage.';
            dom.hudCare.textContent = slot.watered ? 'The soil is being absorbed right now.' : (slot.soil ? 'Check moisture before watering again.' : 'Add soil after placing a container.');
            dom.hudProgressFill.style.width = `${(slot.stage / 4) * 100}%`;
        } else if (slot.container) {
            dom.hudGrowth.textContent = 'Container ready';
            dom.hudGrowthCopy.textContent = 'Add soil, then choose a seed.';
            dom.hudCare.textContent = 'The slot is ready for planting.';
            dom.hudProgressFill.style.width = '10%';
        } else {
            dom.hudGrowth.textContent = state.selectedSeed ? `Seed packet: ${cropData[state.selectedSeed].label}` : 'Pick a seed packet';
            dom.hudGrowthCopy.textContent = state.selectedSeed ? 'Place a container and prepare soil first.' : 'Choose a container, then build the growing bed.';
            dom.hudCare.textContent = 'A good setup matters more than rushing the plant.';
            dom.hudProgressFill.style.width = '0%';
        }
    }

    function updateJournalForEnvironment(id) {
        const env = environmentData[id];
        setJournal({
            mode: 'Environment',
            title: env.label,
            text: env.copy,
            image: env.alert,
            meta: ['Choose the right container', 'Watch water needs', 'Use shade if needed'],
            progress: 0
        });
    }

    function updateJournalForSeed(id, slot = null) {
        const crop = cropData[normalizeCropId(id)];
        setJournal({
            mode: 'Crop Guide',
            title: crop.label,
            text: crop.copy,
            image: asset('crops', `${normalizeCropId(id)}-guide.png`),
            meta: [`Sun: ${crop.sun}`, `Water: ${crop.water}`, `Support: ${crop.support}`],
            progress: slot ? (slot.stage / 4) * 100 : 0
        });
    }

    function updateJournalForEco(id) {
        const eco = ecoData.find(item => item.id === id);
        setJournal({
            mode: 'Eco Guide',
            title: eco.label,
            text: eco.copy,
            image: asset('guide-cards', `${eco.id}-howto.png`),
            meta: [`Bonus: ${eco.bonus}`, 'Use it to improve the bed'],
            progress: 0
        });
    }

    function updateJournalForContainer(id) {
        const container = containerData.find(item => item.id === id);
        setJournal({
            mode: 'Container Guide',
            title: container.label,
            text: container.copy,
            image: asset('ui', 'home-garden-mission-card.png'),
            meta: ['Drainage matters', 'Pick size for roots', 'Match the crop'],
            progress: 0
        });
    }

    function updateJournalForTool(tool) {
        setJournal({
            mode: 'Tool Guide',
            title: tool.label,
            text: tool.copy,
            image: asset('ui', 'home-garden-tip-card.png'),
            meta: [tool.action.toUpperCase(), 'Click a slot to use it'],
            progress: 0
        });
    }

    function updateJournalForSlot(slot) {
        if (!slot.seed) {
            setJournal({
                mode: 'Soil Check',
                title: slot.container ? 'Prepared container' : 'Empty slot',
                text: slot.container ? 'Add soil, then sow a seed.' : 'Place a container to begin the gardening cycle.',
                image: asset('ui', 'home-garden-tip-card.png'),
                meta: slot.container ? ['Soil next', 'Choose a seed'] : ['Container first'],
                progress: 0
            });
            return;
        }

        const crop = cropData[slot.seed];
        setJournal({
            mode: 'Active Plant',
            title: crop.label,
            text: slot.stage >= 4 ? 'The crop is ready to harvest.' : (slot.watered ? 'The plant is absorbing moisture.' : crop.copy),
            image: asset('crops', `${slot.seed}-guide.png`),
            meta: [
                `Stage ${slot.stage}/4`,
                slot.container ? `Container: ${slot.container.replace(/-/g, ' ')}` : 'No container',
                slot.soil ? `Soil: ${slot.soilType.replace(/-/g, ' ')}` : 'No soil'
            ],
            progress: (slot.stage / 4) * 100
        });
    }

    function resetCardSelection() {
        document.querySelectorAll('.dock-card, .tool-card').forEach(card => card.classList.remove('selected'));
    }

    function refreshSelectionHighlight() {
        resetCardSelection();
        if (environmentCardMap.has(state.environment)) environmentCardMap.get(state.environment).classList.add('selected');
        if (state.selectedSeed && seedCardMap.has(state.selectedSeed)) seedCardMap.get(state.selectedSeed).classList.add('selected');
        if (state.selectedContainer && containerCardMap.has(state.selectedContainer)) containerCardMap.get(state.selectedContainer).classList.add('selected');
        if (state.activeEcos.size) {
            ecoCardMap.forEach((card, id) => card.classList.toggle('selected', state.activeEcos.has(id)));
        }
        if (state.activeDecor.size) {
            decorCardMap.forEach((card, id) => card.classList.toggle('selected', state.activeDecor.has(id)));
        }
        if (activeToolCardMap.has(state.selectedTool)) activeToolCardMap.get(state.selectedTool).classList.add('selected');
    }

    function renderSceneDecor() {
        dom.decorLayer.innerHTML = '';

        const alwaysOn = backgroundDecorMap[state.environment] || [];
        const decorativeList = [...new Set([...alwaysOn, ...state.activeDecor])];

        decorativeList.forEach((id, index) => {
            const img = document.createElement('img');
            img.src = asset('decor', `${id}.png`);
            img.alt = id.replace(/-/g, ' ');
            img.className = 'eff-drift';
            img.style.animationDelay = `${index * 0.15}s`;
            img.style.left = `${10 + (index * 13) % 72}%`;
            img.style.top = `${8 + (index % 3) * 18}%`;
            img.style.width = id === 'rooftop-edge' ? '120px' : '88px';
            dom.decorLayer.appendChild(img);
        });

        if (state.activeEcos.has('shade-cloth')) {
            const shade = document.createElement('img');
            shade.src = asset('sustainable', 'shade-cloth.png');
            shade.alt = 'Shade cloth';
            shade.className = 'slot-shade';
            shade.style.opacity = '0.18';
            dom.decorLayer.appendChild(shade);
        }

        if (state.activeEcos.has('mulch-layer')) {
            const mulch = document.createElement('img');
            mulch.src = asset('sustainable', 'mulch-layer.png');
            mulch.alt = 'Mulch layer';
            mulch.className = 'slot-shade';
            mulch.style.top = '72%';
            mulch.style.height = '18%';
            mulch.style.opacity = '0.55';
            dom.decorLayer.appendChild(mulch);
        }

        if (state.activeEcos.has('compost-bin')) {
            const bin = document.createElement('img');
            bin.src = asset('sustainable', 'compost-bin.jpeg');
            bin.alt = 'Compost bin';
            bin.className = 'eff-drift';
            bin.style.left = '5%';
            bin.style.bottom = '10%';
            bin.style.top = 'auto';
            bin.style.width = '92px';
            dom.decorLayer.appendChild(bin);
        }

        state.activeEcos.forEach(id => {
            if (id === 'shade-cloth' || id === 'mulch-layer' || id === 'compost-bin') return;
            const visual = ecoVisualMap[id];
            if (!visual) return;
            const img = document.createElement('img');
            img.src = asset('sustainable', `${id}.png`);
            img.alt = id.replace(/-/g, ' ');
            img.className = 'eff-drift';
            img.style.left = visual.left || 'auto';
            img.style.right = visual.right || 'auto';
            img.style.top = visual.top || 'auto';
            img.style.bottom = visual.bottom || 'auto';
            img.style.width = visual.width || '82px';
            if (visual.height) img.style.height = visual.height;
            if (visual.opacity) img.style.opacity = visual.opacity;
            dom.decorLayer.appendChild(img);
        });
    }

    function renderSlot(index) {
        const slot = state.slots[index];
        const el = dom.grid.children[index];
        if (!el) return;

        const containerImg = el.querySelector('.slot-container');
        const soilImg = el.querySelector('.slot-soil');
        const cropImg = el.querySelector('.slot-crop');
        const supportImg = el.querySelector('.slot-support');
        const shadeImg = el.querySelector('.slot-shade');

        el.classList.toggle('needs-water', Boolean(slot.seed && slot.stage > 0 && slot.stage < 4 && !slot.watered));
        el.classList.toggle('harvestable', Boolean(slot.seed && slot.stage >= 4));

        if (slot.container) {
            containerImg.src = asset('containers', `${slot.container}.png`);
            containerImg.classList.remove('hidden');
        } else {
            containerImg.classList.add('hidden');
            soilImg.classList.add('hidden');
            cropImg.classList.add('hidden');
            supportImg.classList.add('hidden');
            shadeImg.classList.add('hidden');
            return;
        }

        if (slot.soil) {
            soilImg.src = asset('sustainable', `${slot.soilType}.png`);
            soilImg.classList.remove('hidden');
        } else {
            soilImg.classList.add('hidden');
        }

        if (slot.seed) {
            cropImg.src = cropImage(slot.seed, `stage-${Math.max(1, Math.min(4, slot.stage))}`);
            cropImg.classList.remove('hidden');
            cropImg.classList.toggle('visible', slot.stage > 0);
        } else {
            cropImg.classList.add('hidden');
            cropImg.classList.remove('visible');
        }

        if (slot.support) {
            supportImg.src = asset('tools', `${slot.support}.png`);
            supportImg.classList.remove('hidden');
        } else {
            supportImg.classList.add('hidden');
        }

        if (slot.shade) {
            shadeImg.src = asset('tools', 'shade-net.png');
            shadeImg.classList.remove('hidden');
            shadeImg.style.opacity = '0.24';
        } else {
            shadeImg.classList.add('hidden');
        }
    }

    function refreshAllSlots() {
        state.slots.forEach((_, index) => renderSlot(index));
    }

    function getSoilAsset() {
        if (state.activeEcos.has('cocopeat-mix')) return 'cocopeat-mix';
        return 'potting-mix';
    }

    function getGrowthDelay() {
        let delay = 1600;
        if (state.activeEcos.has('compost-bin') || state.activeEcos.has('vermicompost-tub')) delay *= 0.72;
        if (state.activeEcos.has('rain-bucket') || state.activeEcos.has('wick-bottle') || state.activeEcos.has('self-watering-planter')) delay *= 0.78;
        if (state.activeEcos.has('shade-cloth') && state.environment === 'heat-stress-scene') delay *= 0.88;
        return Math.max(550, Math.round(delay));
    }

    function animateStageNotice(effectKey, index) {
        const el = dom.grid.children[index];
        if (!el) return;
        const rect = el.getBoundingClientRect();
        spawnEffect(effectKey, rect.left + rect.width / 2, rect.top + rect.height / 2);
    }

    function placeContainer(index) {
        const slot = state.slots[index];
        if (slot.container) {
            showToast('This slot already has a container.');
            return;
        }

        if (!state.selectedContainer) {
            showToast('Choose a container first.');
            return;
        }

        slot.container = state.selectedContainer;
        slot.soil = false;
        slot.soilType = null;
        renderSlot(index);
        state.focusSlot = index;
        updateHud();
        updateJournalForContainer(state.selectedContainer);
        showToast(`${containerData.find(item => item.id === state.selectedContainer).label} placed.`);
    }

    function addSoil(index) {
        const slot = state.slots[index];
        if (!slot.container) {
            showToast('Place a container before adding soil.');
            return;
        }

        slot.soil = true;
        slot.soilType = getSoilAsset();
        renderSlot(index);
        animateStageNotice('compost', index);
        showToast(`${slot.soilType.replace(/-/g, ' ')} added.`);
        state.focusSlot = index;
        updateHud();
        updateJournalForSlot(slot);
    }

    function plantSeed(index) {
        const slot = state.slots[index];
        if (!slot.container) {
            showToast('Place a container first.');
            return;
        }
        if (!slot.soil) {
            showToast('Add soil before planting.');
            return;
        }
        if (!state.selectedSeed) {
            showToast('Choose a seed packet first.');
            return;
        }
        if (slot.seed) {
            showToast('That slot already has a plant.');
            return;
        }

        slot.seed = state.selectedSeed;
        slot.stage = 1;
        slot.watered = false;
        slot.pests = false;
        renderSlot(index);
        animateStageNotice('compost', index);
        state.focusSlot = index;
        updateHud();
        updateJournalForSlot(slot);
        showToast(`${cropData[slot.seed].label} planted.`);
    }

    function advanceGrowth(index) {
        const slot = state.slots[index];
        if (!slot.seed || slot.stage >= 4 || slot.watered) {
            if (!slot.seed) showToast('Plant a seed first.');
            else if (slot.stage >= 4) showToast('This crop is ready to harvest.');
            else showToast('The plant is still absorbing water.');
            return;
        }

        slot.watered = true;
        slot.stage = Math.min(4, slot.stage + 1);
        state.focusSlot = index;
        renderSlot(index);
        animateStageNotice('water', index);
        showToast(slot.stage === 4 ? `${cropData[slot.seed].label} is fully grown.` : `${cropData[slot.seed].label} moved to stage ${slot.stage}.`);
        updateJournalForSlot(slot);
        updateHud();

        const delay = getGrowthDelay();
        setTimeout(() => {
            slot.watered = false;
            renderSlot(index);
            if (slot.stage === 4) showToast('Harvest time. Use the shears.');
        }, delay);
    }

    function inspectMoisture(index) {
        const slot = state.slots[index];
        state.focusSlot = index;
        updateHud();
        updateJournalForSlot(slot);

        if (!slot.container) {
            showToast('No container yet.');
            return;
        }
        if (!slot.seed) {
            showToast(slot.soil ? 'Soil looks ready for sowing.' : 'Add soil first.');
            return;
        }
        showToast(slot.stage >= 4 ? 'Moisture is not the concern now. Harvest it.' : (slot.watered ? 'Recently watered.' : 'The soil may need water soon.'));
    }

    function addSupport(index) {
        const slot = state.slots[index];
        if (!slot.seed) {
            showToast('Add a crop first.');
            return;
        }
        if (!cropData[slot.seed].support.includes('Yes') && !cropData[slot.seed].support.includes('Maybe')) {
            showToast('This crop does not need a stake.');
            return;
        }
        if (slot.support) {
            showToast('Support is already in place.');
            return;
        }
        slot.support = 'support-stakes';
        renderSlot(index);
        updateJournalForSlot(slot);
        showToast('Support added.');
    }

    function applyShade(index) {
        const slot = state.slots[index];
        if (!slot.seed) {
            showToast('Place a crop first.');
            return;
        }
        slot.shade = !slot.shade;
        renderSlot(index);
        updateJournalForSlot(slot);
        showToast(slot.shade ? 'Shade added.' : 'Shade removed.');
    }

    function sprayPests(index) {
        const slot = state.slots[index];
        if (!slot.seed) {
            showToast('Nothing to spray yet.');
            return;
        }
        slot.pests = false;
        const rect = dom.grid.children[index].getBoundingClientRect();
        spawnEffect('pest', rect.left + rect.width / 2, rect.top + rect.height / 2);
        showToast('Pest pressure reduced.');
        updateJournalForSlot(slot);
    }

    function harvestSlot(index) {
        const slot = state.slots[index];
        if (!slot.seed) {
            showToast('Nothing to harvest here.');
            return;
        }
        if (slot.stage < 4) {
            showToast('Wait until stage 4 before harvesting.');
            return;
        }

        const cropId = slot.seed;
        const crop = cropData[cropId];
        dom.harvestImage.src = asset('crops', `${cropId}-harvest.png`);
        dom.harvestTitle.textContent = `${crop.label} harvested`;
        dom.harvestCopy.textContent = 'The plant has been removed, but the container and soil stay ready for the next cycle.';
        dom.harvestModal.classList.remove('hidden');
        spawnEffect('harvest', dom.grid.children[index].getBoundingClientRect().left + 40, dom.grid.children[index].getBoundingClientRect().top + 40);

        slot.seed = null;
        slot.stage = 0;
        slot.watered = false;
        slot.support = null;
        slot.shade = false;
        slot.pests = false;
        renderSlot(index);
        updateHud();
        setJournal({
            mode: 'Harvest',
            title: `${crop.label} harvested`,
            text: 'The container remains. You can refill the soil and start again without rebuilding the bed.',
            image: asset('crops', `${cropId}-harvest.png`),
            meta: ['Plant removed', 'Container stays', 'Ready for replanting'],
            progress: 100
        });
        showToast(`${crop.label} harvested.`);
    }

    function runToolAction(index) {
        const tool = toolData.find(item => item.id === state.selectedTool);
        const slot = state.slots[index];
        if (!tool) return;

        switch (tool.action) {
            case 'soil':
                addSoil(index);
                break;
            case 'water':
                advanceGrowth(index);
                break;
            case 'spray':
                sprayPests(index);
                break;
            case 'inspect':
                inspectMoisture(index);
                break;
            case 'sow':
                plantSeed(index);
                break;
            case 'stake':
                addSupport(index);
                break;
            case 'shade':
                applyShade(index);
                break;
            case 'harvest':
                harvestSlot(index);
                break;
            default:
                inspectMoisture(index);
                break;
        }
    }

    function handleSlotClick(index) {
        const slot = state.slots[index];
        state.focusSlot = index;

        if (state.selectedContainer && !slot.container) {
            placeContainer(index);
            return;
        }

        if (state.selectedSeed && slot.container && slot.soil && !slot.seed) {
            plantSeed(index);
            return;
        }

        if (state.selectedTool) {
            runToolAction(index);
            return;
        }

        updateJournalForSlot(slot);
        updateHud();
    }

    function toggleEco(id) {
        if (state.activeEcos.has(id)) {
            state.activeEcos.delete(id);
        } else {
            state.activeEcos.add(id);
        }

        renderSceneDecor();
        updateHud();
        updateJournalForEco(id);
        refreshSelectionHighlight();
        showToast(`${ecoData.find(item => item.id === id).label} ${state.activeEcos.has(id) ? 'activated' : 'removed'}.`);
    }

    function toggleDecor(id) {
        if (state.activeDecor.has(id)) {
            state.activeDecor.delete(id);
        } else {
            state.activeDecor.add(id);
        }

        renderSceneDecor();
        updateJournalForSlot(state.slots[state.focusSlot]);
        refreshSelectionHighlight();
        showToast(`${decorData.find(item => item.id === id).label} ${state.activeDecor.has(id) ? 'placed' : 'removed'}.`);
    }

    function setEnvironment(id) {
        state.environment = id;
        dom.background.style.opacity = '0';
        setTimeout(() => {
            dom.background.src = asset('backgrounds', `${id}.png`);
            dom.background.style.opacity = '1';
        }, 180);

        renderSceneDecor();
        updateHud();
        updateJournalForEnvironment(id);
        refreshSelectionHighlight();

        if (id === 'heat-stress-scene') spawnEffect('heat', window.innerWidth * 0.7, window.innerHeight * 0.3);
        if (id === 'indoor-night-care') spawnEffect('pest', window.innerWidth * 0.7, window.innerHeight * 0.3);
        showToast(`${environmentData[id].label} selected.`);
    }

    function selectSeed(id) {
        state.selectedSeed = normalizeCropId(id);
        updateJournalForSeed(state.selectedSeed);
        updateHud();
        refreshSelectionHighlight();
        showToast(`${cropData[state.selectedSeed].label} selected.`);
    }

    function selectContainer(id) {
        state.selectedContainer = id;
        updateJournalForContainer(id);
        updateHud();
        refreshSelectionHighlight();
        showToast(`${containerData.find(item => item.id === id).label} selected.`);
    }

    function selectTool(id) {
        state.selectedTool = id;
        updateJournalForTool(toolData.find(item => item.id === id));
        updateHud();
        refreshSelectionHighlight();
        showToast(`${toolData.find(item => item.id === id).label} ready.`);
    }

    function buildCard(collection, gridEl, type, buildFn) {
        collection.forEach(item => {
            const card = buildFn(item);
            gridEl.appendChild(card);
            if (type === 'env') environmentCardMap.set(item.id, card);
            if (type === 'container') containerCardMap.set(item.id, card);
            if (type === 'seed') seedCardMap.set(item.id, card);
            if (type === 'eco') ecoCardMap.set(item.id, card);
            if (type === 'decor') decorCardMap.set(item.id, card);
            if (type === 'tool') activeToolCardMap.set(item.id, card);
        });
    }

    function createDockCard({ id, label, copy, imgSrc, type, onClick }) {
        const button = document.createElement('button');
        button.className = type === 'tool' ? 'tool-card' : 'dock-card';
        button.type = 'button';
        button.innerHTML = `<img src="${imgSrc}" alt="${label}"><strong>${label}</strong><span>${copy}</span>`;
        button.addEventListener('click', onClick);
        button.addEventListener('mouseenter', event => setHover(label, copy, event.clientX, event.clientY));
        button.addEventListener('mousemove', event => moveHover(event.clientX, event.clientY));
        button.addEventListener('mouseleave', hideHover);
        return button;
    }

    function createArchiveCard({ id, label, copy, imgSrc, onClick }) {
        const card = document.createElement('button');
        card.className = 'archive-card';
        card.type = 'button';
        card.innerHTML = `<img src="${imgSrc}" alt="${label}"><strong>${label}</strong><span>${copy}</span>`;
        card.addEventListener('click', onClick);
        card.addEventListener('mouseenter', event => setHover(label, copy, event.clientX, event.clientY));
        card.addEventListener('mousemove', event => moveHover(event.clientX, event.clientY));
        card.addEventListener('mouseleave', hideHover);
        return card;
    }

    function buildDock() {
        buildCard(
            Object.entries(environmentData).map(([id, entry]) => ({ id, ...entry })),
            dom.envGrid,
            'env',
            item => createDockCard({
                id: item.id,
                label: item.label,
                copy: item.copy,
                imgSrc: asset('backgrounds', `${item.id}.png`),
                type: 'dock',
                onClick: () => {
                    setEnvironment(item.id);
                    document.querySelectorAll('#env-grid .dock-card').forEach(card => card.classList.remove('selected'));
                    environmentCardMap.get(item.id).classList.add('selected');
                }
            })
        );

        buildCard(containerData, dom.containerGrid, 'container', item => createDockCard({
            id: item.id,
            label: item.label,
            copy: item.copy,
            imgSrc: asset('containers', `${item.id}.png`),
            type: 'dock',
            onClick: () => {
                state.selectedContainer = item.id;
                updateJournalForContainer(item.id);
                refreshSelectionHighlight();
            }
        }));

        buildCard(
            Object.entries(cropData).map(([id, entry]) => ({ id, ...entry })),
            dom.seedGrid,
            'seed',
            item => createDockCard({
                id: item.id,
                label: item.label,
                copy: item.copy,
                imgSrc: asset('crops', `${item.id}-icon.png`),
                type: 'dock',
                onClick: () => selectSeed(item.id)
            })
        );

        buildCard(toolData, dom.toolGrid, 'tool', item => createDockCard({
            id: item.id,
            label: item.label,
            copy: item.copy,
            imgSrc: asset('tools', `${item.id}.png`),
            type: 'tool',
            onClick: () => selectTool(item.id)
        }));

        buildCard(ecoData, dom.ecoGrid, 'eco', item => createDockCard({
            id: item.id,
            label: item.label,
            copy: item.copy,
            imgSrc: asset('sustainable', item.id === 'compost-bin' ? 'compost-bin.jpeg' : `${item.id}.png`),
            type: 'dock',
            onClick: () => toggleEco(item.id)
        }));

        buildCard(decorData, dom.decorGrid, 'decor', item => createDockCard({
            id: item.id,
            label: item.label,
            copy: item.copy,
            imgSrc: asset('decor', `${item.id}.png`),
            type: 'dock',
            onClick: () => toggleDecor(item.id)
        }));
    }

    function buildArchive() {
        dom.archiveCropGrid.innerHTML = '';
        dom.archiveEcoGrid.innerHTML = '';

        Object.entries(cropData).forEach(([id, crop]) => {
            dom.archiveCropGrid.appendChild(createArchiveCard({
                id,
                label: crop.label,
                copy: crop.copy,
                imgSrc: asset('crops', `${id}-guide.png`),
                onClick: () => {
                    selectArchiveTab('archive-crops');
                    state.selectedSeed = id;
                    updateJournalForSeed(id, state.slots[state.focusSlot]);
                    refreshSelectionHighlight();
                }
            }));
        });

        ecoData.forEach(eco => {
            dom.archiveEcoGrid.appendChild(createArchiveCard({
                id: eco.id,
                label: eco.label,
                copy: eco.copy,
                imgSrc: asset('guide-cards', `${eco.id}-howto.png`),
                onClick: () => {
                    selectArchiveTab('archive-eco');
                    updateJournalForEco(eco.id);
                }
            }));
        });
    }

    function buildGrid() {
        dom.grid.innerHTML = '';
        state.slots.forEach((slot, index) => {
            const cell = document.createElement('div');
            cell.className = 'garden-slot';
            cell.dataset.index = index;
            cell.innerHTML = `
                <img class="slot-shade hidden" alt="Shade layer">
                <img class="slot-container hidden" alt="Container">
                <img class="slot-soil hidden" alt="Soil">
                <img class="slot-support hidden" alt="Support stakes">
                <img class="slot-crop hidden" alt="Crop">
            `;
            cell.addEventListener('click', () => handleSlotClick(index));
            cell.addEventListener('mouseenter', event => {
                const cropLabel = slot.seed ? cropData[slot.seed].label : 'Empty slot';
                const text = slot.seed
                    ? `Stage ${slot.stage}/4. ${slot.watered ? 'Water is still soaking in.' : 'Click with the watering can to advance.'}`
                    : (slot.container ? 'Add soil, then sow a seed.' : 'Place a container here first.');
                setHover(cropLabel, text, event.clientX, event.clientY);
            });
            cell.addEventListener('mousemove', event => moveHover(event.clientX, event.clientY));
            cell.addEventListener('mouseleave', hideHover);
            dom.grid.appendChild(cell);
        });
    }

    function bindTabs() {
        dom.dockTabs.querySelectorAll('.dock-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                dom.dockTabs.querySelectorAll('.dock-tab').forEach(btn => btn.classList.remove('active'));
                document.querySelectorAll('.dock-panel').forEach(panel => panel.classList.remove('active'));
                tab.classList.add('active');
                document.getElementById(tab.dataset.panel).classList.add('active');
            });
        });

        document.querySelectorAll('.archive-tab').forEach(tab => {
            tab.addEventListener('click', () => selectArchiveTab(tab.dataset.archivePanel));
        });
    }

    function bindActions() {
        dom.journalToggle.addEventListener('click', () => {
            dom.journal.classList.add('hidden');
            dom.journalOpen.classList.remove('hidden');
            state.journalOpen = false;
        });
        dom.journalClose.addEventListener('click', () => {
            dom.journal.classList.add('hidden');
            dom.journalOpen.classList.remove('hidden');
            state.journalOpen = false;
        });
        dom.journalOpen.addEventListener('click', () => {
            dom.journal.classList.remove('hidden');
            dom.journalOpen.classList.add('hidden');
            state.journalOpen = true;
        });
        dom.archiveToggle.addEventListener('click', openArchive);
        dom.archiveClose.addEventListener('click', closeArchive);
        dom.harvestClose.addEventListener('click', () => dom.harvestModal.classList.add('hidden'));
        dom.archiveModal.addEventListener('click', event => {
            if (event.target === dom.archiveModal) closeArchive();
        });
        dom.harvestModal.addEventListener('click', event => {
            if (event.target === dom.harvestModal) dom.harvestModal.classList.add('hidden');
        });

        document.addEventListener('mousemove', event => moveHover(event.clientX, event.clientY));
        window.addEventListener('keydown', event => {
            if (event.key === 'Escape') {
                dom.harvestModal.classList.add('hidden');
                closeArchive();
            }
        });
    }

    function init() {
        buildGrid();
        buildDock();
        bindTabs();
        bindActions();

        state.selectedTool = 'trowel';
        dom.background.src = asset('backgrounds', `${state.environment}.png`);
        renderSceneDecor();
        refreshAllSlots();
        updateJournalForEnvironment(state.environment);
        updateHud();
        refreshSelectionHighlight();
        showToast('Pick a container to begin the gardening cycle.');
    }

    function cropImage(id, stageName) {
        const cropId = normalizeCropId(id);
        return asset('crops', `${cropId}-${stageName}.png`);
    }

    window.addEventListener('resize', () => hideHover());

    init();
});
