# Mountain Farm Game Architecture

## High-Level Structure
The project is a browser-based farm game split across HTML entry pages, CSS for layout, and JavaScript for game logic and shared state.

The main runtime layers are:

1. Page shell and layout in HTML.
2. Shared styling in `css/`.
3. Game bootstrap, canvas logic, and UI wiring in `js/`.
4. Persistent state in `localStorage` and shared runtime objects.
5. Asset folders under `assets/images/`.

## Boot Sequence
The main entry path starts at `index.html`.

1. `index.html` loads the main CSS files and the main JavaScript bundle.
2. `js/main.js` shows a loading screen, waits briefly, and then creates the main `Game` instance.
3. `js/game.js` sets up the canvas, loads assets, initializes plots, and binds event listeners.
4. Support modules such as `js/farm-base.js` and `js/storage-system.js` hydrate shared state and storage views.

## Core Modules

### `js/main.js`
Responsibilities:

- Boot the game after DOM load.
- Show and hide the loading screen.
- Wire market modal behavior.
- Handle global shortcuts and info modals.
- Save on page visibility changes and before unload.

This file is the top-level glue between the page and the game object.

### `js/game.js`
Responsibilities:

- Own the canvas-based mountain game view.
- Manage the player object, plots, camera, input, and UI state.
- Load environment, crop, UI, effect, and building assets for the game canvas.
- Set up mouse, touch, resize, keyboard, and button listeners.
- Control view transitions such as farm areas, plot details, and storage modals.

### `js/farm-base.js`
Responsibilities:

- Define the shared `gameState` object.
- Track resources, crop seed stock, plots, season, day, soil type, practices, fertilizer type, inventory, storage, capacities, news, and sustainable assets.
- Define crop costs, asset costs, soil defaults, and soil-specific profiles.
- Load, sanitize, and persist the shared state.
- Provide helper functions for crop actions, asset use, and resource updates.

### `js/game-state.js`
Responsibilities:

- Provide a separate state manager pattern based on `localStorage`.
- Track resources, sustainable assets, plot state, and crop actions for a legacy or isolated flow.
- Offer methods for planting, watering, fertilizing, harvesting, and updating UI.

### `js/storage-system.js`
Responsibilities:

- Render silo and barn storage views.
- Prefer the shared `farmBase.gameState` structure when available.
- Fall back to `farmStorageData` if the shared runtime is not loaded.
- Resolve crop image aliases so storage cards can use the correct stage-4 artwork.
- Support selling crops, upgrading silo capacity, and showing sustainable asset summaries.

## Shared Data Model
The shared farm state in `js/farm-base.js` is the most important data structure in the project. It includes:

- `resources`: seeds, coins, water, gems, diamonds.
- `cropSeedStock`: crop-specific seed counts.
- `selectedTool` and `selectedCrop`.
- `plots`: the current farm plot map.
- `season` and `day`.
- `soilType` and `soilProfiles`.
- `params`: soil health, groundwater, pH, weather.
- `practices`: mulching, drip irrigation, compost, chemical fertilizer flags.
- `fertilizerType`.
- `inventory` and `priceMap`.
- `storage` and `capacities`.
- `news`.
- `sustainableAssets` and `globalAssetCounts`.

## Persistence Strategy
The code uses multiple persistence layers because different pages load different runtime pieces.

- Shared runtime state is stored in `farmGameState`.
- Storage UI can also use `farmStorageData` as a fallback.
- Legacy mountain-game objects use `mountainFarmGame` and `mountainFarmPlayer`.
- The alluvial legacy flow uses `alluvial_farm_state`.

The important design rule is that pages should still render meaningful state even when the main farm runtime is not active.

## Storage And Asset Rules
Storage rendering does not use raw filenames blindly. It resolves aliases such as:

- `barley` to `plateau-barley`
- `buckwheat` to `mountain-buckwheat`
- `peach` to `mountain-peach`

This keeps the stored crop view aligned with the correct visual family.

For sustainable assets, the barn UI mirrors the shared `gameState.sustainableAssets` inventory when the farm runtime is available.

## UI Ownership
The project is split by responsibility:

- `index.html` owns the main hub layout.
- Soil pages own farm-specific play surfaces.
- `marketplace.html` owns buying, selling, and storage commerce.
- `news.html`, `mentor.html`, and `government-schemes.html` provide supporting gameplay information.
- `js/main.js` handles global behaviors and bootstrap.
- `js/game.js` handles the interactive game canvas.
- `js/storage-system.js` handles the silo and barn modals.

## Why The Architecture Looks This Way
The codebase supports both shared farm pages and older isolated game flows. That is why you will see both a more modern shared `farmState` style and older local state managers. The current architecture keeps those pieces compatible while still letting the hub and marketplace work even if the main runtime is not loaded.