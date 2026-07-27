# Mountain Farm Asset Catalog

## Scope
This catalog covers the main Mountain Farm asset families under `assets/images/`.

Home gardening assets are present in the repository, but they are not included here.

## Asset Folders

### `assets/images/environment/`
Used for the mountain map, soil backgrounds, and plot framing.

Included files:

- `background-mountain.png`
- `background-mountain.jpeg`
- `background-sky.png`
- `blue-bg.jpg`
- `Alluvial-soil-bg.png`
- `Hillside-soil-bg.png`
- `Plateau-soil-bg.png`
- `Mountain-soil-bg.png`
- `plot-border.png`

### `assets/images/buildings/`
Used for storage and farm structure visuals.

Included files:

- `silo.png`
- `storage-barn.png`
- `market-stall.png`
- `gate.png`
- `fence-horizontal.png`
- `fence-vertical.png`

### `assets/images/crops/`
The largest asset family. These are crop growth sprites and crop icons.

Naming pattern:

- `*-stage-1.png`
- `*-stage-2.png`
- `*-stage-3.png`
- `*-stage-4.png`
- `*-icon.png`

Crop families included:

- `rice`
- `wheat`
- `potato`
- `maize`
- `tea`
- `terraced-rice`
- `hill-maize`
- `finger-millet`
- `hill-ginger`
- `cardamom`
- `hill-capsicum`
- `alpine-herbs`
- `mountain-apple`
- `mountain-buckwheat`
- `mountain-peach`
- `mountain-peas`
- `mountain-potato`
- `plateau-barley`
- `plateau-cotton`
- `plateau-gram`
- `plateau-sorghum`
- `plateau-sunflower`
- `plateau-wheat`

### `assets/images/effects/`
Used for animation, feedback, and action highlights.

Included files:

- `dust-puff.png`
- `fertilizer-effect.png`
- `level-up.png`
- `lock-icon.png`
- `sparkle.png`
- `water-effect.png`
- `water-splash.png`

### `assets/images/sustainable/`
Used for sustainable farming assets and their category badges.

Subfolders and files:

- `badges/`: `compost.png`, `drip.png`, `rainwater.png`
- `energy/`: `biogas.png`, `solar-pump.png`, `trees.png`, `wind-turbine.png`
- `soil/`: `compost-pit.png`, `mulch.png`
- `water/`: `drip-controller.png`, `drip-pipes.png`, `rainwater-tank.png`, `well.png`

### `assets/images/tools/`
Used for tool icons in farming interactions.

Included files:

- `hoe.png`
- `shovel.png`
- `watering-can.png`

### `assets/images/ui/`
Used for interface chrome, currency, action buttons, and seed cards.

Included subfolders and files:

- `buttons/`: `button-hover.png`, `button-normal.png`, `button-pressed.png`
- `currency/`: `coin.png`, `coin-stack.png`, `gem.png`, `gem-stack.png`
- `icons/`: `buildings-icon.png`, `fertilizer-icon.png`, `icon-fertilize.png`, `icon-harvest.png`, `icon-plant.png`, `icon-water.png`, `lock-icon.png`, `market-icon.png`, `tools-icon.png`
- `seeds/`: `rice.png`, `wheat.png`, `potato.png`, `maize.png`, `tea.png`, `terraced-rice.png`, `hill-maize.png`, `finger-millet.png`, `hill-ginger.png`, `cardamom.png`

## How The Code Uses These Assets
- The main canvas game loads environment, crop, effect, building, and UI sprites through the game asset loader.
- The hub and storage screens use the static image files directly in the HTML and storage UI.
- Storage rendering uses crop alias mapping so the correct stage-4 crop art appears for stored produce.
- Missing asset fallback behavior exists in some image `onerror` handlers so the UI still renders if a file is unavailable.

## Asset Organization Notes
- Crop assets are organized by growth stage and by visual family.
- Soil-specific crops have distinct prefixed filenames so plateau, hillside, and mountain crops are visually different.
- The repository already contains a separate home-garden asset tree; this catalog intentionally does not enumerate it.

## Page Asset Map

### `index.html`
Primary assets used by the hub:

- `assets/images/environment/background-mountain.png`
- `assets/images/buildings/silo.png`
- `assets/images/buildings/storage-barn.png`
- `assets/images/ui/player-avatar.png`
- `assets/images/ui/currency/coin.png`
- `assets/images/ui/currency/gem.png`
- `assets/images/ui/currency/coin-stack.png` and `gem-stack.png` where the UI needs stacked currency art
- `assets/images/crops/wheat-stage-4.png` and `assets/images/crops/rice-stage-4.png` in the storage modals

The page also depends on the mountain soil overlays, the soil-region hit areas, and the basic UI icon set from `assets/images/ui/icons/`.

### `alluvial-farm.html`
Primary assets used by the alluvial page:

- `assets/images/environment/Alluvial-soil-bg.png`
- `assets/images/crops/rice-stage-4.png`
- `assets/images/crops/maize-stage-4.png`
- `assets/images/crops/wheat-stage-4.png`
- `assets/images/crops/potato-stage-4.png`
- `assets/images/crops/tea-stage-4.png`
- `assets/images/crops/rice-icon.png` and `wheat-icon.png` when the game runtime falls back to icon-based crop cards
- `assets/images/ui/icons/icon-plant.png`
- `assets/images/ui/icons/icon-water.png`
- `assets/images/ui/icons/icon-harvest.png`
- `assets/images/environment/Alluvial-soil-bg.png` as the soil summary badge in the sidebar

The page mostly uses the shared crop and tool icon vocabulary and keeps the terrain art alluvial-specific.

### `hillside-farm.html`
Primary assets used by the hillside page:

- `assets/images/environment/Hillside-soil-bg.png`
- `assets/images/crops/terraced-rice-icon.png`
- `assets/images/crops/hill-maize-icon.png`
- `assets/images/crops/finger-millet-icon.png`
- `assets/images/crops/hill-ginger-icon.png`
- `assets/images/crops/cardamom-icon.png`
- `assets/images/crops/hill-capsicum-icon.png`
- `assets/images/ui/icons/icon-plant.png`
- `assets/images/ui/icons/icon-water.png`
- `assets/images/ui/icons/icon-harvest.png`
- `assets/images/environment/Hillside-soil-bg.png` for the sidebar soil badge

The hillside page also uses terrace-friendly asset labels such as contour grass, hill tank, and terrace trees, even when the underlying action icons are shared.

### `plateau-farm.html`
Primary assets used by the plateau page:

- `assets/images/environment/Plateau-soil-bg.png`
- `assets/images/crops/plateau-wheat-icon.png`
- `assets/images/crops/plateau-barley-icon.png`
- `assets/images/crops/plateau-gram-icon.png`
- `assets/images/crops/plateau-sunflower-icon.png`
- `assets/images/crops/plateau-cotton-icon.png`
- `assets/images/crops/plateau-sorghum-icon.png`
- `assets/images/ui/icons/icon-plant.png`
- `assets/images/ui/icons/icon-water.png`
- `assets/images/ui/icons/icon-harvest.png`
- `assets/images/environment/Plateau-soil-bg.png` for the plateau soil summary art

This page is the clearest example of the plateau-specific crop family naming scheme.

### `mountain-farm.html`
Primary assets used by the mountain page:

- `assets/images/environment/Mountain-soil-bg.png`
- `assets/images/crops/mountain-buckwheat-icon.png`
- `assets/images/crops/mountain-potato-icon.png`
- `assets/images/crops/mountain-apple-icon.png`
- `assets/images/crops/alpine-herbs-icon.png`
- `assets/images/crops/mountain-peach-icon.png`
- `assets/images/crops/mountain-peas-icon.png`
- `assets/images/ui/icons/icon-plant.png`
- `assets/images/ui/icons/icon-water.png`
- `assets/images/ui/icons/icon-harvest.png`
- `assets/images/environment/Mountain-soil-bg.png` for the soil badge and summary visual

It also leans on mountain-specific asset labels such as snow melt tank, windbreak trees, and sheltered terraces.

### `marketplace.html`
Primary assets used by the marketplace:

- `assets/images/ui/currency/coin.png`
- `assets/images/ui/currency/gem.png`
- `assets/images/crops/wheat-stage-4.png`
- `assets/images/crops/rice-stage-4.png`
- `assets/images/crops/maize-stage-4.png`
- `assets/images/crops/potato-stage-4.png`
- `assets/images/crops/tea-stage-4.png`
- `assets/images/sustainable/badges/rainwater.png`
- `assets/images/sustainable/energy/wind-turbine.png`
- `assets/images/sustainable/energy/biogas.png`
- `assets/images/sustainable/soil/mulch.png`
- `assets/images/sustainable/water/drip-controller.png`
- `assets/images/sustainable/energy/solar-pump.png`
- `assets/images/effects/fertilizer-effect.png`
- `assets/images/tools/hoe.png`
- `assets/images/tools/watering-can.png`
- `assets/images/tools/shovel.png`
- `assets/images/buildings/storage-barn.png`
- `assets/images/buildings/market-stall.png`

This page is the richest asset consumer because it surfaces crops, equipment, fertilizers, sustainable systems, and storage visuals all in one place.

### `news.html`
Primary assets used by the news page:

- No major raster image set is required for the current page shell.
- The visual style is mostly CSS-driven through gradients, floating shapes, and card styling.

If this page expands later, it can still reuse the general UI icon library, but it does not depend on one today.

### `mentor.html`
Primary assets used by the mentor page:

- Crop imagery from `assets/images/crops/`
- Stage-4 crop art such as `rice-stage-4.png`, `maize-stage-4.png`, `wheat-stage-4.png`, `potato-stage-4.png`, and `tea-stage-4.png`
- Plateau crop icons such as `plateau-barley-icon.png`, `plateau-gram-icon.png`, and `plateau-sunflower-icon.png`
- Hillside crop icons such as `terraced-rice-icon.png`, `hill-maize-icon.png`, `finger-millet-icon.png`, `hill-ginger-icon.png`, and `cardamom-icon.png`
- Mountain crop icons such as `mountain-buckwheat-icon.png`, `mountain-potato-icon.png`, `mountain-apple-icon.png`, `alpine-herbs-icon.png`, `mountain-peach-icon.png`, and `mountain-peas-icon.png`

The page reuses crop assets as teaching visuals rather than as gameplay sprites.

### `government-schemes.html`
Primary assets used by the schemes page:

- No dedicated raster asset library is required for the current layout.
- The page depends mainly on CSS styling, cards, buttons, modal overlays, and progress bars.

### `start.html` and `menu.html`
Primary assets used by the entry screens:

- No page-specific raster assets are required.
- These screens are intentionally lightweight and rely on CSS gradients and text-based calls to action.

## Cross-Page Asset Notes
- The crop folders are divided by terrain family, so the same crop type can have different art depending on the soil page.
- The UI icon folder is shared across the hub, soil pages, and marketplace pages for actions, currency, and navigation.
- The sustainable asset folders are used both as gameplay items and as teaching visuals on the marketplace, mentor, and storage screens.
- Crop alias mapping in the storage system helps stored items point to the correct family-specific stage-4 artwork.