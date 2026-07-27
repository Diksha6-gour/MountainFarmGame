# Mountain Farm Game Guide

## Scope
This guide covers the main Mountain Farm game, the shared farm flow, the storage systems, and the supporting pages that connect to gameplay.

Home gardening is intentionally excluded for now.

## What The Game Is
Mountain Farm is a browser farming game built around a mountain landscape with multiple soil zones. The core loop is:

1. Buy seeds or farm supplies from the Marketplace.
2. Move into a soil-specific farm page.
3. Plant crops, then water and fertilize them.
4. Wait for growth, harvest when ready, and store or sell produce.
5. Spend earnings on more seeds, storage upgrades, and sustainable assets.

## Main Pages
- `index.html`: main hub and overview screen.
- `alluvial-farm.html`: riverside/alluvial farm experience.
- `hillside-farm.html`: hillside farm experience.
- `plateau-farm.html`: plateau farm experience.
- `mountain-farm.html`: mountain farm experience.
- `marketplace.html`: buy seeds, sell produce, and manage storage sales.
- `news.html`: farming news and market updates.
- `mentor.html`: gameplay and farming guidance.
- `government-schemes.html`: scheme browsing and rewards information.
- `menu.html` and `start.html`: navigation and entry flow.

## How To Play
The game is built around soil-specific farming decisions.

### 1. Start From The Hub
The main screen shows your farmer profile, current resources, storage buildings, news, marketplace access, and the mountain map. Use it to decide where to farm next.

### 2. Buy The Right Seeds
The Marketplace is where seeds are purchased. Different crops are better suited to different soil zones, so crop choice matters. The UI also supports buying in small quantities or larger packs depending on the page.

### 3. Choose A Soil Zone
The center map exposes clickable regions for the major soil zones. Each soil area has a different baseline, so the same crop can behave differently depending on location.

### 4. Plant, Water, Fertilize
Planting consumes seeds and lowers some resources slightly. Watering costs water and boosts growth conditions. Fertilizer and sustainable assets can improve fertility, quality, yield, or water use.

### 5. Wait For Growth
Crops grow over time. The game checks readiness before harvest, so you cannot sell immediately after planting. The current code uses a simplified growth timer in some flows for testing and progression.

### 6. Harvest And Store
Harvested crops can go into storage. The silo is for crop storage, while the barn is used for produce storage and sustainable-asset summaries. Use storage carefully because capacity is part of the strategy.

### 7. Sell At The Right Time
Use the Marketplace or storage screens to sell crops. Prices vary by crop and storage path, so storage choice affects return.

## Controls
- Mouse or touch: select plots, regions, tabs, seeds, and modal actions.
- `H`: harvest the selected ready plot.
- `M`: open or close the market.
- `I`: open the game information modal.

## Resources And Progression
The game tracks a small set of resources and progress values:

- Coins: main currency for buying and upgrades.
- Seeds: consumed when planting.
- Water: consumed by irrigation actions.
- Gems and diamonds: premium or special currencies on some pages.
- Storage capacity: limits how much can be held before selling.
- Sustainable assets: compost, mulch, drip, rainwater, solar, wind, biogas, and trees.

Progression is centered on better crop choices, better storage handling, and more efficient farming systems.

## Storage And Selling
The storage UI is split into two ideas:

- Silo: crop storage, usually tied to cereal or harvested crop stock.
- Barn: produce storage and sustainable-asset summaries.

The UI prefers the shared farm state when it exists. If the farm runtime is not loaded, it falls back to saved local state so pages like the hub and marketplace still show useful information.

## Saving And Reloading
The game auto-saves on visibility changes and before unload. If you refresh or close the page, progress is meant to persist.

Common saved keys include:

- `farmGameState`
- `farmStorageData`
- `mountainFarmGame`
- `mountainFarmPlayer`
- `alluvial_farm_state`

## Practical Tips
- Match crop choice to soil type instead of planting everything everywhere.
- Use water and fertilizer where they create the biggest return.
- Keep storage from filling completely; sell before capacity becomes a problem.
- Use the Mentor page for guidance and the News page for context on farm conditions and market behavior.

## What This Guide Does Not Cover
This guide does not document home gardening features, assets, or flows. Those are intentionally left for a separate document set later.

## Page Deep Dives

### `index.html`
This is the main hub and the first gameplay screen. It is built as a three-column layout with a left sidebar for the player profile, mentor shortcut, live farming news, and marketplace access; a center map showing the mountain background and the clickable soil regions; and a right sidebar with market prices, a next-steps checklist, and a government schemes promo card.

Assets and visual elements on this page include the player avatar, coin and gem currency icons, the silo and barn building icons, the mountain overview background, and the invisible soil-region overlays that point players toward the four soil pages. The page also contains the silo and barn storage modals, each of which uses crop thumbnails, storage bars, and upgrade/sell buttons.

Information on this page is intentionally broad. It summarizes the player profile, current resources, land details, the main crop focus, and the recommended next actions. It is the place where players jump out to the mentor, news, marketplace, and government schemes pages.

### `alluvial-farm.html`
This page represents the river-fed alluvial farming zone. The center of the page is a full-screen farming field layered over `Alluvial-soil-bg.png`, with a 3x6 plot grid that represents river-adjacent, fertile valley, and highland strips. The left sidebar contains the alluvial crop list, action tools, fertilizer buttons, and sustainable asset controls. The right sidebar holds the soil status panel, activity log, crop instructions, soil summary, and a live news ticker.

The visible crop assets on this page are the alluvial crop seeds: rice, maize, wheat, potato, and tea. These are shown as seed icons or crop icons in the sidebar, with the page also relying on the common plant, water, and harvest icons from the UI folder. The sustainable-asset controls use the shared action vocabulary for compost, mulch, drip irrigation, rainwater, solar, wind, biogas, trees, and remove-asset actions.

The informational content on this page focuses on high fertility, good water availability, and well-drained land. It describes what grows best in alluvial soil, highlights the practical crop mix, and shows live soil values such as groundwater, soil health, and pH. The page is also wired to the shared farm-base runtime and the alluvial-specific farm script.

### `hillside-farm.html`
This page is the terraced hillside farming zone. Like the other soil pages, it uses a full-screen farming field, but the background is `Hillside-soil-bg.png` and the plot language is terrace-based rather than flat-field based. The left sidebar presents hillside-only crops, actions, fertilizers, and slope-friendly sustainable assets. The right sidebar shows terrace water levels, soil health, soil pH, weather, plot instructions, land and soil summaries, and a hillside news ticker.

The page-specific crop assets are terraced rice, hill maize, finger millet, hill ginger, cardamom, and hill capsicum. The asset language is tuned to erosion control and slope management, so labels such as contour grass, hill tank, terrace trees, and grass strip appear in the sustainable-assets section. The shared UI icons still drive planting, watering, harvesting, and general management.

The page information emphasizes drainage, erosion risk, cool climate behavior, and terrace suitability. It explains which crops fit upper terraces, mid slopes, and lower benches, and it frames the hillside as a water-sensitive but productive zone. The page is connected to `js/hillside-farm.js` plus the shared farm-base state.

### `plateau-farm.html`
This page represents the plateau or tableland farming zone. The center field uses `Plateau-soil-bg.png` and a 3x6 grid with slightly different soil logic for dry edges, central fields, and pond-adjacent areas. The left sidebar provides plateau-specific crops, common actions, fertilizer controls, and a sustainable-asset block. The right sidebar displays plateau water, soil health, pH, weather, activity logging, plot guidance, soil summaries, and a farm-news strip.

The plateau crop assets are wheat, barley, gram, sunflower, cotton, and sorghum. The page also uses plateau-specific icon files such as `plateau-wheat-icon.png`, `plateau-barley-icon.png`, `plateau-gram-icon.png`, `plateau-sunflower-icon.png`, `plateau-cotton-icon.png`, and `plateau-sorghum-icon.png`. Its sustainable-asset labels lean into tableland farming: compost pit, mulch cover, drip irrigation, farm pond tank, solar pump, wind turbine, biogas unit, and shelter belt trees.

The page information describes flat tableland soil, good drainage, dry winds, and the crops that benefit from those conditions. It presents the plateau as a grain, pulse, and oilseed zone, with crop guidance tied to water efficiency and wind exposure. The page runs through `js/plateau-farm.js` and the shared farm-base system.

### `mountain-farm.html`
This page is the high-altitude mountain farming zone. It uses `Mountain-soil-bg.png` for the center field and again arranges a 3x6 plot grid, but the field language is centered around altitude, snow melt, sheltered terraces, and rocky soil. The left sidebar contains mountain crops, actions, fertilizer options, and mountain-appropriate sustainable assets. The right sidebar shows snow-melt water, soil health, temperature, weather, activity logs, plot instructions, soil summaries, and mountain news.

The mountain crop assets are buckwheat, mountain potato, mountain apple, alpine herbs, peach, and green peas. The page uses the related image files from `assets/images/crops/`, including mountain-buckwheat, mountain-potato, mountain-apple, alpine-herbs, mountain-peach, and mountain-peas variants. The sustainable-assets list is also mountain-specific in naming, with labels like snow melt tank, windbreak trees, and shelter-focused protection tools.

The information on this page explains cool climate behavior, shallow rocky soil, frost and wind risks, and the best crop families for altitude. It also calls out the temperature window and the need for sheltered growing strategies. The page is tied to `js/mountain-farm.js` and the shared farm-base runtime.

### `marketplace.html`
This page is the commerce and supply center. It opens with a header that shows the player currency totals, followed by category tabs for crops and seeds, sustainable assets, fertilizers, tools and equipment, and storage and sales. Each category is a self-contained section with item cards, purchase buttons, short educational tips, and icons that help players understand what they are buying.

The page’s main assets are crop images, sustainable-asset images, fertilizer art, tool icons, building icons, and currency icons. The crops section uses stage-4 crop art for wheat, rice, maize, potato, and tea. The sustainable section uses images such as rainwater, wind turbine, biogas, mulch, drip controller, and solar pump. The fertilizer section reuses the fertilizer-effect artwork. The tools section uses hoe, watering can, shovel, and building imagery for storage expansion and the smart assistant card. The storage section itself contains inventory, silo, barn, and seed-stock panels.

The page information is practical and economic. It explains climate suitability, expected growth cycles, water needs, and why certain crops are premium or high value. It also provides the player with a direct interface for storing cereals in the silo, storing produce in the barn, and selling inventory or stored items. This page is backed by `js/marketplace.js` and the shared farm-base state.

### `news.html`
This is the innovation and agri-tech news hub. The page uses a cyber-styled, full-screen layout with a left filter sidebar, a main content grid, and a modal for reading article details. The filter list sorts cards by category, and the card grid can be narrowed by tech, urban farming, home gardening, sustainable systems, climate resilience, and research.

This page has almost no page-specific raster imagery. Its atmosphere comes mostly from CSS gradients, floating hex overlays, data lines, and animated panels rather than from image files. The actual content is the large set of news cards, each with a badge, archive date, title, summary, and view-details trigger. The page includes several home-gardening cards and a launch link to the home-garden studio, but those entries are intentionally outside the scope of this documentation set.

The information here is editorial rather than mechanical. It gives the player broader farming context, from drones and IoT irrigation to climate advisories, sustainable practices, and research news. It is primarily a knowledge and discovery page rather than a direct action page.

### `mentor.html`
This page is the farm encyclopedia and learning studio. It has a dramatic header, a left chapter navigator, and a large scrollable content area on the right. Each chapter is a topic section with a title, intro line, information card, and crop science cards or quick-fact panels.

The page uses many crop image assets from the crop folder, especially stage-4 visuals and matching icons for crops discussed in the encyclopedia. The alluvial chapter shows rice, maize, wheat, potato, and tea imagery. The plateau chapter uses plateau-barley, plateau-gram, plateau-sunflower, and similar assets. Other chapters reuse the hillside and mountain crop image families where relevant. The page is mostly a content-and-reference experience rather than a game-action screen.

The information content is deep and educational. It explains soil science, agronomy, water usage, root behavior, crop cycles, and sustainable systems across alluvial plains, plateau land, hillside terraces, mountain peaks, soil regeneration, water wisdom, and sustainable farming systems. This page is designed to teach the player why the different soil pages behave differently.

### `government-schemes.html`
This page is the support and benefits browser. It includes a header, a state filter, a category filter, a gamification box with points and progress, a search bar, a schemes carousel, carousel indicators, quick facts, a help button, a help modal, and an eligibility-check modal.

The page has almost no image-heavy asset dependency. Its presentation is mostly driven by CSS and structured cards rather than standalone image files. The most important visual elements are the filter controls, progress bars, buttons, and card layouts that surface the scheme data.

The information on this page explains cash support, insurance, loans, landless farmer support, and women-farmer categories. It teaches the player how to filter by state, how to check eligibility, and how the point system works. It is a knowledge-and-benefits page rather than a farming action page.

### `start.html`
This is the landing splash screen. It presents the game title, a short description of the farming adventure, a feature list, and a single start button that forwards the player to the menu page. The page uses a simple bright gradient and basic button styling rather than any game art.

It does not rely on the farm image library. Its role is to introduce the game at a very high level and give the player a single clear path into the menu flow.

### `menu.html`
This is the lightweight entry menu. It shows the welcome title, a brief description of the soil-driven farming experience, and one primary button to enter the main game hub. It is intentionally minimal and uses the same simple gradient styling as the start screen.

Like the start screen, it does not depend on the main farm asset library. It exists to keep the path into the game clean and obvious.

## Page Relationships
The pages are connected as a loop rather than a one-way flow.

- `start.html` and `menu.html` create the entry ramp.
- `index.html` is the hub that branches into the farm zones, marketplace, mentor, news, and schemes.
- The soil pages handle planting and harvesting in their own terrain.
- `marketplace.html` feeds the soil pages with seeds, tools, and stored value.
- `news.html`, `mentor.html`, and `government-schemes.html` provide supporting context and gameplay motivation.

This structure is why the page documentation is split by page rather than by asset folder alone.